import logging
import time
import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from app.core.config import get_settings
from app.core.security import AuthenticatedUser, get_current_user
from app.database.supabase_client import get_user_supabase
from app.services.file_extractor import extract_text_from_upload
from app.services.gemini_service import compute_content_hash, generate_flashcards_with_gemini

logger = logging.getLogger("studymate.flashcards")
router = APIRouter(prefix="/flashcards", tags=["Flashcards"])


@router.post("/generate")
async def generate_flashcards(
    file: UploadFile | None = File(default=None),
    notes: str | None = Form(default=None),
    title: str = Form(default="Study Deck"),
    topic: str = Form(default="General"),
    difficulty: str = Form(default="medium"),
    count: int = Form(default=10),
    user: AuthenticatedUser = Depends(get_current_user),
):
    request_id = uuid.uuid4().hex[:10]
    started = time.perf_counter()
    settings = get_settings()
    extracted_parts: list[str] = []
    source_type = "notes"
    file_name = None
    page_count = 1

    if file and file.filename:
        file_text, ext, page_count = await extract_text_from_upload(file, settings.MAX_UPLOAD_BYTES)
        extracted_parts.append(file_text)
        source_type = ext
        file_name = file.filename

    if notes and notes.strip():
        extracted_parts.append(notes.strip())

    combined_text = "\n\n".join(extracted_parts).strip()
    if len(combined_text) < 30:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "code": "DOCUMENT_EMPTY",
                "message": "Please provide a valid file or at least 30 characters of study notes.",
            },
        )

    count = max(3, min(25, count))
    if difficulty not in {"easy", "medium", "hard"}:
        difficulty = "medium"

    generated = generate_flashcards_with_gemini(
        text=combined_text,
        topic=topic,
        difficulty=difficulty,
        count=count,
        request_id=request_id,
    )

    try:
        db = get_user_supabase(user.access_token)

        material_res = (
            db.table("study_materials")
            .insert(
                {
                    "user_id": user.id,
                    "title": title.strip() or "Study Deck",
                    "source_type": source_type,
                    "file_name": file_name,
                    "extracted_text": combined_text[:50000],
                    "word_count": len(combined_text.split()),
                    "status": "processed",
                }
            )
            .execute()
        )
        material_id = material_res.data[0]["id"] if material_res.data else None

        set_res = (
            db.table("flashcard_sets")
            .insert(
                {
                    "user_id": user.id,
                    "material_id": material_id,
                    "title": title.strip() or "Study Deck",
                    "topic": topic.strip() or "General",
                    "card_count": len(generated),
                    "mastered_count": 0,
                }
            )
            .execute()
        )
        if not set_res.data:
            raise RuntimeError("Empty response when creating flashcard_sets.")
        saved_set = set_res.data[0]

        rows = [
            {
                "user_id": user.id,
                "set_id": saved_set["id"],
                "question": c.question,
                "answer": c.answer,
                "simple_explanation": c.simple_explanation,
                "example": c.example,
                "topic": c.topic or topic,
                "difficulty": c.difficulty,
                "content_hash": compute_content_hash(c.question, c.answer),
            }
            for c in generated
        ]
        cards_res = db.table("flashcards").insert(rows).execute()
        saved_cards = cards_res.data or []

        if saved_cards:
            rev_rows = [
                {
                    "user_id": user.id,
                    "flashcard_id": card["id"],
                    "mastery_status": "new",
                }
                for card in saved_cards
            ]
            db.table("revision_records").insert(rev_rows).execute()

        xp_earned = 50
        prof = db.table("profiles").select("xp_total").eq("id", user.id).limit(1).execute()
        if prof.data:
            db.table("profiles").update({"xp_total": prof.data[0]["xp_total"] + xp_earned}).eq(
                "id", user.id
            ).execute()
    except Exception as exc:
        logger.error(
            "request_id=%s endpoint=/flashcards/generate error_category=DATABASE_SAVE_ERROR duration_ms=%d",
            request_id,
            int((time.perf_counter() - started) * 1000),
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={
                "code": "DATABASE_SAVE_ERROR",
                "message": "Flashcards were generated but could not be saved to your account. Please retry.",
            },
        ) from exc

    logger.info(
        "request_id=%s endpoint=/flashcards/generate model=%s cards=%d duration_ms=%d db_result=ok",
        request_id,
        settings.GEMINI_MODEL,
        len(saved_cards),
        int((time.perf_counter() - started) * 1000),
    )
    return {
        "set": saved_set,
        "flashcards": saved_cards,
        "xp_earned": xp_earned,
        "page_count": page_count,
        "word_count": len(combined_text.split()),
    }


@router.get("")
def list_flashcards(
    set_id: str | None = Query(default=None),
    user: AuthenticatedUser = Depends(get_current_user),
):
    db = get_user_supabase(user.access_token)
    query = db.table("flashcards").select("*").eq("user_id", user.id).order("created_at", desc=True)
    if set_id:
        query = query.eq("set_id", set_id)
    res = query.limit(200).execute()
    return res.data or []


@router.get("/{flashcard_id}")
def get_flashcard(flashcard_id: str, user: AuthenticatedUser = Depends(get_current_user)):
    db = get_user_supabase(user.access_token)
    res = (
        db.table("flashcards")
        .select("*")
        .eq("id", flashcard_id)
        .eq("user_id", user.id)
        .limit(1)
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=404, detail="Flashcard not found.")
    return res.data[0]


@router.delete("/{flashcard_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_flashcard(flashcard_id: str, user: AuthenticatedUser = Depends(get_current_user)):
    db = get_user_supabase(user.access_token)
    db.table("flashcards").delete().eq("id", flashcard_id).eq("user_id", user.id).execute()
    return None
