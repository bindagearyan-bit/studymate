from fastapi import APIRouter, Depends, HTTPException
from app.core.security import AuthenticatedUser, get_current_user
from app.database.supabase_client import get_user_supabase
from app.schemas.domain import MemeGenerateRequest
from app.services.gemini_service import generate_meme_concept_with_gemini
from app.services.mememind_service import find_licensed_educational_visual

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
        .maybe_single()
        .execute()
    )
    if not card_res.data:
        raise HTTPException(status_code=404, detail="Flashcard not found.")
    card = card_res.data

    concept = generate_meme_concept_with_gemini(
        question=card["question"],
        answer=card["answer"],
        topic=card.get("topic", "General"),
    )
    image_url, attribution, is_fallback = await find_licensed_educational_visual(concept.keywords)

    saved = (
        db.table("memes")
        .upsert(
            {
                "user_id": user.id,
                "flashcard_id": card["id"],
                "keywords": concept.keywords,
                "image_url": image_url,
                "source_attribution": attribution,
                "caption": concept.caption,
                "concept_explanation": concept.concept_explanation,
                "is_fallback": is_fallback,
            },
            on_conflict="user_id,flashcard_id",
        )
        .execute()
    )
    return saved.data[0]
