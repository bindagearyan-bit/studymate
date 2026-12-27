from datetime import datetime, timedelta, timezone


def calculate_sm2(
    rating: str,
    prev_ease: float = 2.5,
    prev_interval: int = 0,
    prev_reps: int = 0,
) -> tuple[float, int, int, str, datetime, int]:
    """
    Modular SM-2 spaced repetition scheduler.
    Returns (ease_factor, interval_days, repetitions, mastery_status, next_review_at, xp_earned).
    """
    quality_map = {"again": 1, "hard": 3, "good": 4, "easy": 5}
    q = quality_map.get(rating, 4)

    if q < 3:
        reps = 0
        interval = 1
    else:
        if prev_reps == 0:
            interval = 1
        elif prev_reps == 1:
            interval = 6
        else:
            interval = max(1, round(prev_interval * prev_ease))
        reps = prev_reps + 1

    if rating == "easy" and reps == 1:
        interval = 4

    ease = prev_ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    ease = max(1.3, round(ease, 2))

    if reps >= 3 and interval >= 6:
        mastery = "mastered"
    elif reps >= 1:
        mastery = "learning"
    else:
        mastery = "new"

    xp_map = {"again": 5, "hard": 10, "good": 15, "easy": 20}
    xp = xp_map.get(rating, 10)
    next_review = datetime.now(timezone.utc) + timedelta(days=interval)

    return ease, interval, reps, mastery, next_review, xp
