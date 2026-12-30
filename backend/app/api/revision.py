from datetime import date, datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from app.core.security import AuthenticatedUser, get_current_user
from app.database.supabase_client import get_user_supabase
from app.schemas.domain import RevisionReviewRequest
from app.services.revision_service import calculate_sm2

router = APIRouter(prefix="/revision", tags=["Revision"])


@router.get("/due")
def get_due_revisions(user: AuthenticatedUser = Depends(get_current_user)):
    db = get_user_supabase(user.access_token)
    now_iso = datetime.now(timezone.utc).isoformat()
    due_res = (
        db.table("revision_records")
        .select("flashcard_id")
        .eq("user_id", user.id)
        .neq("mastery_status", "mastered")
        .lte("next_review_at", now_iso)
        .limit(50)
        .execute()
    )
    ids = [r["flashcard_id"] for r in (due_res.data or [])]
    if not ids:
        return []
    cards_res = (
        db.table("flashcards")
        .select("*")
        .eq("user_id", user.id)
        .in_("id", ids)
        .execute()
    )
    return cards_res.data or []


@router.post("/review")
def submit_review(
    payload: RevisionReviewRequest,
    user: AuthenticatedUser = Depends(get_current_user),
):
    db = get_user_supabase(user.access_token)
    card_res = (
        db.table("flashcards")
        .select("id, set_id")
        .eq("id", payload.flashcard_id)
        .eq("user_id", user.id)
        .limit(1)
        .execute()
    )
    if not card_res.data:
        raise HTTPException(status_code=404, detail="Flashcard not found.")
    card_row = card_res.data[0]

    rec_res = (
        db.table("revision_records")
        .select("*")
        .eq("user_id", user.id)
        .eq("flashcard_id", payload.flashcard_id)
        .limit(1)
        .execute()
    )
    prev = rec_res.data[0] if rec_res.data else {}
    ease, interval, reps, mastery, next_review, xp = calculate_sm2(
        rating=payload.rating,
        prev_ease=float(prev.get("ease_factor", 2.5)),
        prev_interval=int(prev.get("interval_days", 0)),
        prev_reps=int(prev.get("repetitions", 0)),
    )

    now_dt = datetime.now(timezone.utc)
    db.table("revision_records").upsert(
        {
            "user_id": user.id,
            "flashcard_id": payload.flashcard_id,
            "ease_factor": ease,
            "interval_days": interval,
            "repetitions": reps,
            "last_rating": payload.rating,
            "mastery_status": mastery,
            "next_review_at": next_review.isoformat(),
            "last_reviewed_at": now_dt.isoformat(),
        },
        on_conflict="user_id,flashcard_id",
    ).execute()

    # Log study session & update XP/streak
    db.table("study_sessions").insert(
        {
            "user_id": user.id,
            "set_id": card_row["set_id"],
            "cards_reviewed": 1,
            "duration_seconds": 30,
            "xp_earned": xp,
            "ended_at": now_dt.isoformat(),
        }
    ).execute()

    prof = (
        db.table("profiles")
        .select("xp_total, streak_days, last_study_date")
        .eq("id", user.id)
        .limit(1)
        .execute()
    )
    if prof.data:
        p = prof.data[0]
        today_str = date.today().isoformat()
        last_date = p.get("last_study_date")
        streak = p.get("streak_days", 0)
        if last_date != today_str:
            streak = streak + 1
        db.table("profiles").update(
            {
                "xp_total": p.get("xp_total", 0) + xp,
                "streak_days": streak,
                "last_study_date": today_str,
            }
        ).eq("id", user.id).execute()

    return {
        "next_review_at": next_review.isoformat(),
        "interval_days": interval,
        "mastery_status": mastery,
        "xp_earned": xp,
    }
