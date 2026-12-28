import asyncio
import io
import pytest
from fastapi import HTTPException, UploadFile
from fastapi.testclient import TestClient

from app.main import app
from app.services.file_extractor import extract_text_from_upload
from app.services.gemini_service import compute_content_hash
from app.services.revision_service import calculate_sm2

client = TestClient(app)


def test_health():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


@pytest.mark.parametrize(
    "path",
    [
        "/api/v1/users/me",
        "/api/v1/collections",
        "/api/v1/flashcards",
        "/api/v1/analytics/overview",
        "/api/v1/revision/due",
    ],
)
def test_unauthorized_requests_rejected(path: str):
    resp = client.get(path)
    assert resp.status_code == 401


def test_sm2_scheduling():
    ease, interval, reps, mastery, _, xp = calculate_sm2("easy", 2.5, 0, 0)
    assert reps == 1
    assert interval == 4
    assert mastery == "learning"
    assert xp == 20

    _, interval_again, reps_again, mastery_again, _, _ = calculate_sm2("again", ease, interval, reps)
    assert reps_again == 0
    assert interval_again == 1
    assert mastery_again == "new"


def test_content_hash_deduplication():
    h1 = compute_content_hash("What is ATP?", "Energy currency")
    h2 = compute_content_hash("  what is atp? ", "energy currency  ")
    assert h1 == h2


def test_file_extractor_rejects_empty_and_unsupported():
    async def _run():
        empty = UploadFile(filename="notes.txt", file=io.BytesIO(b""))
        with pytest.raises(HTTPException) as exc:
            await extract_text_from_upload(empty, 1024 * 1024)
        assert exc.value.status_code == 400

        bad = UploadFile(filename="malware.exe", file=io.BytesIO(b"MZ1234"))
        with pytest.raises(HTTPException) as exc2:
            await extract_text_from_upload(bad, 1024 * 1024)
        assert exc2.value.status_code == 400

        good = UploadFile(
            filename="bio.txt",
            file=io.BytesIO(b"Mitochondria produce ATP through cellular respiration in eukaryotic cells."),
        )
        text, ext, _pages = await extract_text_from_upload(good, 1024 * 1024)
        assert ext == "txt"
        assert "Mitochondria" in text

    asyncio.run(_run())
