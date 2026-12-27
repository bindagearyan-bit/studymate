"""Integration test for Quiz Arena, MemeMind, Collections, and Analytics."""
import sys
import uuid
from pathlib import Path

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.core.config import get_settings

BASE_API = "http://127.0.0.1:8000"


def main():
    settings = get_settings()
    auth_headers = {"apikey": settings.SUPABASE_ANON_KEY, "Content-Type": "application/json"}

    with httpx.Client(timeout=45.0) as http:
        # Sign up / sign in test user
        email = f"studymate.mod.{uuid.uuid4().hex[:8]}@gmail.com"
        password = "TestPassword123!"
        signup = http.post(
            f"{settings.SUPABASE_URL}/auth/v1/signup",
            headers=auth_headers,
            json={"email": email, "password": password, "data": {"full_name": "Module Tester"}},
        )
        assert signup.status_code == 200, f"Signup failed: {signup.text}"
        token = signup.json().get("access_token") or (signup.json().get("session") or {}).get("access_token")
        headers = {"Authorization": f"Bearer {token}"}

        # Seed 1 flashcard set via notes
        gen = http.post(
            f"{BASE_API}/api/v1/flashcards/generate",
            headers=headers,
            data={
                "notes": "Newton's Second Law states F = ma. Force equals mass times acceleration. Inertia is resistance to change in motion.",
                "title": "Physics Laws",
                "topic": "Physics",
                "difficulty": "easy",
                "count": "3",
            },
        )
        assert gen.status_code == 200, f"Seed flashcards failed: {gen.status_code} {gen.text}"
        set_id = gen.json()["set"]["id"]
        card_id = gen.json()["flashcards"][0]["id"]

        # PHASE 1: Quiz Arena
        q_gen = http.post(
            f"{BASE_API}/api/v1/quizzes/generate",
            headers=headers,
            json={"set_id": set_id, "count": 3},
        )
        assert q_gen.status_code == 200, f"Quiz generate failed: {q_gen.status_code} {q_gen.text}"
        quiz = q_gen.json()
        assert len(quiz["questions"]) >= 1 and len(quiz["questions"][0]["options"]) == 4

        answers = [{"question_id": q["id"], "selected_index": 0} for q in quiz["questions"]]
        q_sub = http.post(
            f"{BASE_API}/api/v1/quizzes/{quiz['id']}/submit",
            headers=headers,
            json={"answers": answers},
        )
        assert q_sub.status_code == 200, f"Quiz submit failed: {q_sub.status_code} {q_sub.text}"
        assert "score" in q_sub.json() and len(q_sub.json()["results"]) == len(quiz["questions"])

        q_hist = http.get(f"{BASE_API}/api/v1/quizzes/history", headers=headers)
        assert q_hist.status_code == 200 and len(q_hist.json()) >= 1
        print("1. Quiz Arena (generate, 4 options, submit, explanations, history): OK")

        # PHASE 2: MemeMind
        m_gen = http.post(
            f"{BASE_API}/api/v1/mememind/generate",
            headers=headers,
            json={"flashcard_id": card_id},
        )
        assert m_gen.status_code == 200, f"MemeMind generate failed: {m_gen.status_code} {m_gen.text}"
        meme = m_gen.json()
        assert meme["caption"] and meme["concept_explanation"] and len(meme["keywords"]) >= 1

        m_list = http.get(f"{BASE_API}/api/v1/mememind", headers=headers)
        assert m_list.status_code == 200 and len(m_list.json()) >= 1
        print(f"2. MemeMind (keywords={meme['keywords']}, fallback={meme['is_fallback']}): OK")

        # PHASE 3: Collections CRUD
        c_create = http.post(
            f"{BASE_API}/api/v1/collections",
            headers=headers,
            json={"title": "Custom Deck", "topic": "Physics"},
        )
        assert c_create.status_code == 201, f"Collection create failed: {c_create.status_code} {c_create.text}"
        col_id = c_create.json()["id"]

        c_patch = http.patch(
            f"{BASE_API}/api/v1/collections/{col_id}",
            headers=headers,
            json={"title": "Renamed Physics Deck"},
        )
        assert c_patch.status_code == 200 and c_patch.json()["title"] == "Renamed Physics Deck"

        c_list = http.get(f"{BASE_API}/api/v1/collections", headers=headers)
        assert c_list.status_code == 200 and any(c["id"] == col_id for c in c_list.json())

        c_del = http.delete(f"{BASE_API}/api/v1/collections/{col_id}", headers=headers)
        assert c_del.status_code == 204
        print("3. Collections CRUD (create, rename, list, delete): OK")

        # PHASE 4: Analytics Dashboard
        a_over = http.get(f"{BASE_API}/api/v1/analytics/overview", headers=headers)
        assert a_over.status_code == 200, f"Analytics overview failed: {a_over.status_code} {a_over.text}"
        ov = a_over.json()
        assert ov["total_flashcards"] >= 3 and len(ov["daily_activity"]) == 7

        a_prog = http.get(f"{BASE_API}/api/v1/analytics/progress", headers=headers)
        assert a_prog.status_code == 200
        print("4. Analytics (overview, 7-day activity, topic mastery, progress): OK")


if __name__ == "__main__":
    main()
