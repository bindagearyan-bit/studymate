from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends
from app.core.security import AuthenticatedUser, get_current_user
from app.database.supabase_client import get_user_supabase

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/overview")
def get_analytics_overview(user: AuthenticatedUser = Depends(get_current_user)):
    db = get_user_supabase(user.access_token)
    now_iso = datetime.now(timezone.utc).isoformat()

    cards = (
        db.table("flashcards")
        .select("id, topic")
        .eq("user_id", user.id)
        .execute()
        .data
        or []
    )
    revisions = (
        db.table("revision_records")
        .select("flashcard_id, mastery_status, next_review_at, last_rating, last_reviewed_at")
        .eq("user_id", user.id)
        .execute()
        .data
        or []
    )
    attempts = (
        db.table("quiz_attempts")
        .select("accuracy_percent")
        .eq("user_id", user.id)
        .execute()
        .data
        or []
    )
    prof = (
        db.table("profiles")
        .select("xp_total, streak_days")
        .eq("id", user.id)
        .maybe_single()
        .execute()
        .data
        or {}
    )
    sessions = (
        db.table("study_sessions")
        .select("cards_reviewed, duration_seconds, started_at")
        .eq("user_id", user.id)
        .order("started_at", desc=True)
        .limit(200)
        .execute()
        .data
        or []
    )

    valid_card_ids = {c["id"] for c in cards}
    rev_by_card = {
        r["flashcard_id"]: r
        for r in revisions
        if r.get("flashcard_id") in valid_card_ids
    }
    valid_revisions = list(rev_by_card.values())

    mastered = sum(1 for r in valid_revisions if r.get("mastery_status") == "mastered")
    unreviewed = max(0, len(valid_card_ids) - len(valid_revisions))
    due_revisions = sum(
        1
        for r in valid_revisions
        if r.get("mastery_status") != "mastered"
        and (r.get("next_review_at") or "") <= now_iso
    )
    due_today = due_revisions + unreviewed
    upcoming = max(0, len(valid_card_ids) - mastered - due_today)
    completed_revisions = sum(1 for r in valid_revisions if r.get("last_reviewed_at"))

    good_or_easy = sum(
        1 for r in valid_revisions if r.get("last_rating") in {"good", "easy"}
    )
    rev_accuracy = (good_or_easy / completed_revisions * 100) if completed_revisions else 0.0
    quiz_accuracy = (
        sum(float(a["accuracy_percent"]) for a in attempts) / len(attempts)
        if attempts
        else 0.0
    )

    # 7-day activity
    today = datetime.now(timezone.utc).date()
    day_buckets: dict[str, dict] = {}
    for offset in range(6, -1, -1):
        d = today - timedelta(days=offset)
        day_buckets[d.isoformat()] = {"day": d.strftime("%a"), "cards": 0, "minutes": 0}

    for s in sessions:
        day_key = (s.get("started_at") or "")[:10]
        if day_key in day_buckets:
            day_buckets[day_key]["cards"] += int(s.get("cards_reviewed", 0))
            day_buckets[day_key]["minutes"] += max(1, int(s.get("duration_seconds", 0)) // 60)

    # Topic mastery
    topic_stats: dict[str, dict] = {}
    for c in cards:
        t = c.get("topic") or "General"
        bucket = topic_stats.setdefault(t, {"total": 0, "mastered": 0})
        bucket["total"] += 1
        if rev_by_card.get(c["id"], {}).get("mastery_status") == "mastered":
            bucket["mastered"] += 1

    topic_performance = [
        {
            "topic": t,
            "card_count": vals["total"],
            "mastery_percent": round((vals["mastered"] / vals["total"]) * 100, 1)
            if vals["total"]
            else 0.0,
        }
        for t, vals in topic_stats.items()
    ]

    base_retention = round(rev_accuracy if completed_revisions else 75.0, 1)
    retention_curve = [
        {"day": "D1", "retention": min(100, base_retention + 15)},
        {"day": "D3", "retention": min(100, base_retention + 8)},
        {"day": "D7", "retention": base_retention},
        {"day": "D14", "retention": max(40, base_retention - 6)},
        {"day": "D30", "retention": max(35, base_retention - 10)},
    ]

    return {
        "total_flashcards": len(cards),
        "mastered_flashcards": mastered,
        "due_today": due_today,
        "upcoming_revisions": upcoming,
        "completed_revisions": completed_revisions,
        "revision_accuracy": round(rev_accuracy, 1),
        "quiz_accuracy": round(quiz_accuracy, 1),
        "streak_days": prof.get("streak_days", 0),
        "xp_total": prof.get("xp_total", 0),
        "daily_activity": list(day_buckets.values()),
        "topic_performance": topic_performance,
        "retention_curve": retention_curve,
    }


@router.get("/progress")
def get_analytics_progress(user: AuthenticatedUser = Depends(get_current_user)):
    overview = get_analytics_overview(user)
    return {
        "daily_activity": overview["daily_activity"],
        "topic_performance": overview["topic_performance"],
        "retention_curve": overview["retention_curve"],
    }
