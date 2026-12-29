from fastapi import APIRouter, Depends, HTTPException
from app.core.security import AuthenticatedUser, get_current_user
from app.database.supabase_client import get_user_supabase
from app.schemas.domain import MemeGenerateRequest
from app.services.gemini_service import generate_meme_concept_with_gemini
from app.services.mememind_service import fetch_d3vd_memes, generate_meme_image

router = APIRouter(prefix="/mememind", tags=["MemeMind"])


@router.get("")
def list_memes(user: AuthenticatedUser = Depends(get_current_user)):
    db = get_user_supabase(user.access_token)
    res = (
        db.table("memes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .limit(50)
        .execute()
    )
    return res.data or []


@router.get("/feed")
def get_real_meme_feed(_user: AuthenticatedUser = Depends(get_current_user)):
    return fetch_d3vd_memes()


@router.post("/generate")
async def generate_meme(
    payload: MemeGenerateRequest,
    user: AuthenticatedUser = Depends(get_current_user),
):
    db = get_user_supabase(user.access_token)
    card_res = (
        db.table("flashcards")
        .select("*")
        .eq("id", payload.flashcard_id)
        .eq("user_id", user.id)
        .limit(1)
        .execute()
    )
    if not card_res.data:
        raise HTTPException(status_code=404, detail="Flashcard not found.")
    card = card_res.data[0]

    try:
        concept = generate_meme_concept_with_gemini(
            question=card["question"],
            answer=card["answer"],
            topic=card.get("topic", "General"),
        )
        keywords = concept.keywords
        caption = concept.caption
        explanation = concept.concept_explanation
    except HTTPException:
        topic_name = card.get("topic", "Study")
        keywords = [topic_name.lower(), "study", "concept"]
        caption = f"Me trying to remember {topic_name}: {card['answer'][:65]}"
        explanation = card.get("simple_explanation") or card["answer"]

    image_url, attribution = generate_meme_image(
        question=card["question"],
        answer=card["answer"],
        topic=card.get("topic", "General"),
        caption=caption,
    )

    saved = (
        db.table("memes")
        .upsert(
            {
                "user_id": user.id,
                "flashcard_id": card["id"],
                "keywords": keywords,
                "image_url": image_url,
                "source_attribution": attribution,
                "caption": caption,
                "concept_explanation": explanation,
                "is_fallback": False,
            },
            on_conflict="user_id,flashcard_id",
        )
        .execute()
    )
    return saved.data[0]
