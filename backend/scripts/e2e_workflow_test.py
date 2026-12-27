"""End-to-end integration test for StudyMate AI (Supabase + FastAPI + Gemini + RLS)."""
import sys
import uuid
from pathlib import Path

import fitz
import httpx

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.core.config import get_settings
from app.database.supabase_client import get_supabase_anon

BASE_API = "http://127.0.0.1:8000"


def make_sample_pdf_bytes() -> bytes:
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text(
        (72, 72),
        "Photosynthesis converts light energy into chemical energy in plants.\n"
        "Chlorophyll absorbs sunlight in chloroplasts to produce glucose and oxygen.",
    )
    return doc.tobytes()


def main():
    settings = get_settings()
    assert settings.SUPABASE_URL and settings.SUPABASE_ANON_KEY, "Supabase env missing"
    assert settings.GEMINI_API_KEY, "GEMINI_API_KEY missing"

    # 1. Health & Frontend check
    with httpx.Client(timeout=15.0) as http:
        h = http.get(f"{BASE_API}/health")
        assert h.status_code == 200 and h.json()["status"] == "ok", f"Health failed: {h.text}"
        print("1. Backend /health: OK")

        fe = http.get("http://127.0.0.1:5173")
        assert fe.status_code == 200 and "StudyMate AI" in fe.text, "Frontend failed to load"
        print("2. Frontend http://127.0.0.1:5173: OK")

        # 2. Register / Sign in test student 1 via Supabase Auth REST
        email1 = f"studymate.e2e.{uuid.uuid4().hex[:8]}@gmail.com"
        password = "TestPassword123!"
        auth_headers = {"apikey": settings.SUPABASE_ANON_KEY, "Content-Type": "application/json"}
        signup1 = http.post(
            f"{settings.SUPABASE_URL}/auth/v1/signup",
            headers=auth_headers,
            json={"email": email1, "password": password, "data": {"full_name": "E2E Student"}},
        )
        assert signup1.status_code == 200, f"Signup failed: {signup1.status_code} {signup1.text}"
        s1_data = signup1.json()
        token1 = s1_data.get("access_token") or (s1_data.get("session") or {}).get("access_token")
        if not token1:
            signin1 = http.post(
                f"{settings.SUPABASE_URL}/auth/v1/token?grant_type=password",
                headers=auth_headers,
                json={"email": email1, "password": password},
            )
            assert signin1.status_code == 200, f"Signin failed: {signin1.status_code} {signin1.text}"
            token1 = signin1.json()["access_token"]
        headers1 = {"Authorization": f"Bearer {token1}"}
        print("3. Student registration & login (JWT): OK")

        # 3. Profile check
        me = http.get(f"{BASE_API}/api/v1/users/me", headers=headers1)
        assert me.status_code == 200, f"/users/me failed: {me.status_code} {me.text}"
        print("4. Authenticated /users/me: OK")

        # 4. Upload small sample PDF -> Extract -> Gemini -> Save in Supabase
        pdf_bytes = make_sample_pdf_bytes()
        gen = http.post(
            f"{BASE_API}/api/v1/flashcards/generate",
            headers=headers1,
            files={"file": ("photosynthesis.pdf", pdf_bytes, "application/pdf")},
            data={"title": "Photosynthesis E2E", "topic": "Biology", "difficulty": "easy", "count": "3"},
            timeout=60.0,
        )
        assert gen.status_code == 200, f"PDF generate failed: {gen.status_code} {gen.text}"
        gen_data = gen.json()
        set_id = gen_data["set"]["id"]
        cards = gen_data["flashcards"]
        assert len(cards) >= 1, "No flashcards returned"
        print(f"5. PDF -> Gemini -> Supabase ({len(cards)} flashcards saved, set_id={set_id}): OK")

        # 5. Retrieve saved flashcards
        fetched = http.get(f"{BASE_API}/api/v1/flashcards?set_id={set_id}", headers=headers1)
        assert fetched.status_code == 200 and len(fetched.json()) == len(cards)
        print("6. Retrieve saved flashcards: OK")

        # 6. Test Again, Hard, Good, Easy revision ratings
        card_id = cards[0]["id"]
        for rating in ("again", "hard", "good", "easy"):
            rev = http.post(
                f"{BASE_API}/api/v1/revision/review",
                headers=headers1,
                json={"flashcard_id": card_id, "rating": rating},
            )
            assert rev.status_code == 200, f"Review {rating} failed: {rev.status_code} {rev.text}"
        print("7. Smart Revision ratings (Again/Hard/Good/Easy): OK")

        # 7. Error handling checks
        bad_pdf = http.post(
            f"{BASE_API}/api/v1/flashcards/generate",
            headers=headers1,
            files={"file": ("bad.pdf", b"not a pdf", "application/pdf")},
        )
        assert bad_pdf.status_code == 400, f"Expected 400 for invalid PDF, got {bad_pdf.status_code}"

        empty_txt = http.post(
            f"{BASE_API}/api/v1/flashcards/generate",
            headers=headers1,
            files={"file": ("empty.txt", b"", "text/plain")},
        )
        assert empty_txt.status_code == 400, f"Expected 400 for empty file, got {empty_txt.status_code}"

        bad_ext = http.post(
            f"{BASE_API}/api/v1/flashcards/generate",
            headers=headers1,
            files={"file": ("script.exe", b"MZ123", "application/octet-stream")},
        )
        assert bad_ext.status_code == 400, f"Expected 400 for unsupported file, got {bad_ext.status_code}"

        unauth = http.get(f"{BASE_API}/api/v1/flashcards", headers={"Authorization": "Bearer invalid.jwt.token"})
        assert unauth.status_code == 401, f"Expected 401 for invalid JWT, got {unauth.status_code}"
        print("8. Error handling (invalid PDF, empty file, unsupported ext, invalid JWT): OK")

        # 8. RLS isolation check with User 2
        email2 = f"studymate.e2e2.{uuid.uuid4().hex[:8]}@gmail.com"
        signup2 = http.post(
            f"{settings.SUPABASE_URL}/auth/v1/signup",
            headers=auth_headers,
            json={"email": email2, "password": password},
        )
        token2 = signup2.json().get("access_token") or (signup2.json().get("session") or {}).get("access_token")
        if token2:
            headers2 = {"Authorization": f"Bearer {token2}"}
            other_cards = http.get(f"{BASE_API}/api/v1/flashcards?set_id={set_id}", headers=headers2)
            assert other_cards.status_code == 200 and other_cards.json() == [], "RLS isolation failed!"
            print("9. RLS user isolation: OK")


if __name__ == "__main__":
    main()
