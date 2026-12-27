from fastapi import APIRouter, Depends, HTTPException
from app.core.security import AuthenticatedUser, get_current_user
from app.database.supabase_client import get_user_supabase
from app.schemas.domain import QuizGenerateRequest, QuizSubmitRequest
from app.services.gemini_service import generate_quiz_with_gemini

router = APIRouter(prefix="/quizzes", tags=["Quizzes"])


@router.post("/generate")
def generate_quiz(
    payload: QuizGenerateRequest,
    user: AuthenticatedUser = Depends(get_current_user),
):
    db = get_user_supabase(user.access_token)
    query = db.table("flashcards").select("*").eq("user_id", user.id)
    if payload.set_id:
        query = query.eq("set_id", payload.set_id)
    if payload.topic:
        query = query.eq("topic", payload.topic)
    cards_res = query.limit(40).execute()
    cards = cards_res.data or []

    if not cards:
        raise HTTPException(
            status_code=400,
            detail="No flashcards found to generate a quiz. Create a flashcard deck first.",
        )

    questions = generate_quiz_with_gemini(cards, payload.count)
    quiz_title = f"{cards[0].get('topic', 'Study')} Quiz"

    quiz_res = (
        db.table("quizzes")
        .insert(
            {
                "user_id": user.id,
                "set_id": payload.set_id,
                "title": quiz_title,
                "question_count": len(questions),
            }
        )
        .execute()
    )
    quiz = quiz_res.data[0]

    q_rows = [
        {
            "quiz_id": quiz["id"],
            "user_id": user.id,
            "question": q.question,
            "options": q.options,
            "correct_index": q.correct_index,
            "explanation": q.explanation,
            "topic": q.topic,
        }
        for q in questions
    ]
    saved_questions = db.table("quiz_questions").insert(q_rows).execute().data or []

    # Do not expose correct_index to the client before submission
    client_questions = [
        {
            "id": q["id"],
            "question": q["question"],
            "options": q["options"],
            "topic": q["topic"],
        }
        for q in saved_questions
    ]

    return {
        "id": quiz["id"],
        "title": quiz["title"],
        "set_id": quiz["set_id"],
        "questions": client_questions,
        "created_at": quiz["created_at"],
    }


@router.post("/{quiz_id}/submit")
def submit_quiz(
    quiz_id: str,
    payload: QuizSubmitRequest,
    user: AuthenticatedUser = Depends(get_current_user),
):
    db = get_user_supabase(user.access_token)
    q_res = (
        db.table("quiz_questions")
        .select("*")
        .eq("quiz_id", quiz_id)
        .eq("user_id", user.id)
        .execute()
    )
    questions = q_res.data or []
    if not questions:
        raise HTTPException(status_code=404, detail="Quiz not found.")

    answer_map = {a.question_id: a.selected_index for a in payload.answers}
    score = 0
    results = []

    for q in questions:
        selected = answer_map.get(q["id"], -1)
        correct = q["correct_index"]
        is_correct = selected == correct
        if is_correct:
            score += 1
        results.append(
            {
                "question_id": q["id"],
                "selected_index": selected,
                "correct_index": correct,
                "is_correct": is_correct,
                "explanation": q.get("explanation", ""),
            }
        )

    total = len(questions)
    accuracy = round((score / total) * 100, 2) if total else 0.0
    xp_earned = score * 15 + 10

    attempt_res = (
        db.table("quiz_attempts")
        .insert(
            {
                "quiz_id": quiz_id,
                "user_id": user.id,
                "score": score,
                "total_questions": total,
                "accuracy_percent": accuracy,
                "answers_json": results,
                "xp_earned": xp_earned,
            }
        )
        .execute()
    )
    attempt = attempt_res.data[0]

    prof = db.table("profiles").select("xp_total").eq("id", user.id).maybe_single().execute()
    if prof.data:
        db.table("profiles").update({"xp_total": prof.data["xp_total"] + xp_earned}).eq(
            "id", user.id
        ).execute()

    return {
        "attempt_id": attempt["id"],
        "quiz_id": quiz_id,
        "score": score,
        "total_questions": total,
        "accuracy_percent": accuracy,
        "xp_earned": xp_earned,
        "results": results,
    }


@router.get("/history")
def quiz_history(user: AuthenticatedUser = Depends(get_current_user)):
    db = get_user_supabase(user.access_token)
    res = (
        db.table("quiz_attempts")
        .select("id, quiz_id, score, total_questions, accuracy_percent, completed_at")
        .eq("user_id", user.id)
        .order("completed_at", desc=True)
        .limit(30)
        .execute()
    )
    return res.data or []
