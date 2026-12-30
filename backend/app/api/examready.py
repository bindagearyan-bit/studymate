import json
import logging
import os
import re
import time
from typing import Optional
import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from app.core.config import get_settings
from app.core.security import AuthenticatedUser, get_current_user
from app.database.supabase_client import get_user_supabase
from app.services.file_extractor import extract_text_from_upload

router = APIRouter(prefix="/examready", tags=["ExamReady"])
logger = logging.getLogger("studymate.examready")

DEFAULT_DRIVE_FOLDER_ID = "1N2QMVN2CjH6V5SIlSyTijkN3R3F1MJn0"
_PAPERS_CACHE: dict = {"expires_at": 0.0, "papers": []}


class ExamAnswerOut(BaseModel):
    question: str
    subject: str
    exam_type: str
    marks: int
    estimated_length: str
    introduction: str
    key_points: list[str]
    example_or_table: str
    conclusion: str
    keywords: list[str]
    missing_from_notes: str


class SaveExamAnswerRequest(BaseModel):
    question: str
    subject: str
    exam_type: str
    marks: int
    answer_json: dict


def _parse_paper_metadata(name: str, file_id: str, mime_type: str) -> dict:
    upper = name.upper()
    exam_type = "ESE" if "ESE" in upper or "END" in upper else ("MSE" if "MSE" in upper or "MID" in upper else "General")
    year_match = re.search(r"(20\d{2})", name)
    year = year_match.group(1) if year_match else "N/A"
    clean_subject = re.sub(r"\.(pdf|docx|pptx|txt)$", "", name, flags=re.IGNORECASE)
    return {
        "id": file_id,
        "name": name,
        "subject": clean_subject,
        "exam_type": exam_type,
        "year": year,
        "mime_type": mime_type,
        "view_url": f"https://drive.google.com/file/d/{file_id}/view",
        "download_url": f"https://drive.google.com/uc?export=download&id={file_id}",
    }


@router.get("/papers")
def list_pyq_papers(
    exam_type: Optional[str] = None,
    subject: Optional[str] = None,
    query: Optional[str] = None,
    user: AuthenticatedUser = Depends(get_current_user),
):
    api_key = os.getenv("GOOGLE_DRIVE_API_KEY", "").strip()
    folder_id = os.getenv("GOOGLE_DRIVE_FOLDER_ID", DEFAULT_DRIVE_FOLDER_ID).strip()

    if not api_key:
        return {
            "papers": [],
            "drive_configured": False,
            "folder_url": f"https://drive.google.com/drive/folders/{folder_id}",
            "message": "Set GOOGLE_DRIVE_API_KEY on the backend to index and search the Google Drive PYQ folder.",
        }

    now = time.time()
    if _PAPERS_CACHE["expires_at"] > now and _PAPERS_CACHE["papers"]:
        papers = _PAPERS_CACHE["papers"]
    else:
        try:
            resp = httpx.get(
                "https://www.googleapis.com/drive/v3/files",
                params={
                    "q": f"'{folder_id}' in parents and trashed = false",
                    "fields": "files(id, name, mimeType)",
                    "pageSize": 100,
                    "key": api_key,
                },
                timeout=12.0,
            )
            if resp.status_code != 200:
                return {
                    "papers": [],
                    "drive_configured": True,
                    "folder_url": f"https://drive.google.com/drive/folders/{folder_id}",
                    "message": f"Google Drive API returned status {resp.status_code}. Ensure the folder is shared publicly or accessible to the API key.",
                }
            files = resp.json().get("files", [])
            papers = [
                _parse_paper_metadata(f["name"], f["id"], f.get("mimeType", ""))
                for f in files
                if f.get("id") and f.get("name")
            ]
            _PAPERS_CACHE["papers"] = papers
            _PAPERS_CACHE["expires_at"] = now + 600
        except Exception:
            return {
                "papers": [],
                "drive_configured": True,
                "folder_url": f"https://drive.google.com/drive/folders/{folder_id}",
                "message": "Could not reach Google Drive API right now.",
            }

    filtered = papers
    if exam_type and exam_type.upper() in {"MSE", "ESE"}:
        filtered = [p for p in filtered if p["exam_type"] == exam_type.upper()]
    if subject:
        s = subject.lower()
        filtered = [p for p in filtered if s in p["subject"].lower() or s in p["name"].lower()]
    if query:
        q = query.lower()
        filtered = [p for p in filtered if q in p["name"].lower() or q in p["subject"].lower()]

    return {
        "papers": filtered,
        "drive_configured": True,
        "folder_url": f"https://drive.google.com/drive/folders/{folder_id}",
    }


@router.post("/generate")
async def generate_exam_answer(
    exam_type: str = Form("ESE"),
    subject: str = Form("General"),
    unit: str = Form(""),
    marks: int = Form(6),
    style: str = Form("simple_english"),
    question: str = Form(...),
    notes: str = Form(""),
    file: Optional[UploadFile] = File(None),
    user: AuthenticatedUser = Depends(get_current_user),
):
    extracted_text = ""
    source_ref = None
    if file is not None:
        try:
            extracted_text = await extract_text_from_upload(file, 15 * 1024 * 1024)
        except Exception as exc:
            logger.warning("ExamReady PDF extraction fallback (%s): %s", file.filename, type(exc).__name__)
            extracted_text = ""
        source_ref = file.filename

    combined_notes = "\n\n".join(p for p in [notes.strip(), extracted_text.strip()] if p)
    if len(combined_notes) > 25000:
        combined_notes = combined_notes[:25000]

    settings = get_settings()
    if not settings.GEMINI_API_KEY:
        raise HTTPException(status_code=503, detail="Gemini API key is not configured.")

    length_guide = {
        2: "Short and direct (60-90 words, 2-3 crisp points).",
        4: "Moderate explanation (140-200 words, 4-5 clear points).",
        6: "Detailed structured answer (250-350 words, 6+ numbered points + example).",
        8: "Comprehensive university exam answer (400-550 words, full structure + example/comparison).",
        10: "Comprehensive university exam answer (500-650 words, full structure + example/comparison).",
    }.get(marks, "Detailed structured answer (250-350 words).")

    prompt = (
        f"You are an expert university exam coach.\n"
        f"Exam: {exam_type} | Subject: {subject} | Unit: {unit or 'General'} | Marks: {marks}\n"
        f"Style: {style} | Target length: {length_guide}\n"
        f"Question: {question}\n\n"
        f"Student Notes:\n{combined_notes or 'No notes provided — answer using standard academic syllabus and note that notes were not provided.'}\n\n"
        "Return a structured university exam answer. If student notes were provided and lack something, mention it in missing_from_notes."
    )

    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=ExamAnswerOut,
                temperature=0.3,
            ),
        )
        data = json.loads(response.text)
        data["question"] = question
        data["subject"] = subject
        data["exam_type"] = exam_type
        data["marks"] = marks
        if source_ref:
            data["source_reference"] = source_ref
        return data
    except Exception as exc:
        logger.exception("ExamReady generation failed")
        raise HTTPException(status_code=502, detail=f"Answer generation is temporarily unavailable ({type(exc).__name__}).")


@router.get("/history")
def get_exam_history(user: AuthenticatedUser = Depends(get_current_user)):
    db = get_user_supabase(user.access_token)
    try:
        res = (
            db.table("examready_answers")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", desc=True)
            .limit(30)
            .execute()
        )
        return res.data or []
    except Exception:
        return []


@router.post("/save")
def save_exam_answer(
    payload: SaveExamAnswerRequest,
    user: AuthenticatedUser = Depends(get_current_user),
):
    db = get_user_supabase(user.access_token)
    try:
        res = (
            db.table("examready_answers")
            .insert(
                {
                    "user_id": user.id,
                    "question": payload.question,
                    "subject": payload.subject,
                    "exam_type": payload.exam_type,
                    "marks": payload.marks,
                    "answer_json": payload.answer_json,
                }
            )
            .execute()
        )
        return (res.data or [{}])[0]
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Could not save answer: {type(exc).__name__}")


@router.delete("/{answer_id}")
def delete_exam_answer(answer_id: str, user: AuthenticatedUser = Depends(get_current_user)):
    db = get_user_supabase(user.access_token)
    try:
        db.table("examready_answers").delete().eq("id", answer_id).eq("user_id", user.id).execute()
        return {"deleted": True}
    except Exception:
        raise HTTPException(status_code=500, detail="Could not delete answer.")
