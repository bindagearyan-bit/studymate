import hashlib
import json
from fastapi import HTTPException, status
from google import genai
from google.genai import types
from app.core.config import get_settings
from app.schemas.domain import (
    GeneratedFlashcardBatch,
    GeneratedFlashcardItem,
    GeneratedMemePayload,
    GeneratedQuizBatch,
    GeneratedQuizQuestion,
)

MAX_CHUNK_CHARS = 12000


def compute_content_hash(question: str, answer: str) -> str:
    normalized = f"{question.strip().lower()}::{answer.strip().lower()}"
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def _get_client() -> genai.Client:
    settings = get_settings()
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on the backend.",
        )
    return genai.Client(api_key=settings.GEMINI_API_KEY)


def _chunk_text(text: str, chunk_size: int = MAX_CHUNK_CHARS) -> list[str]:
    if len(text) <= chunk_size:
        return [text]
    chunks: list[str] = []
    start = 0
    while start < len(text) and len(chunks) < 3:
        end = min(len(text), start + chunk_size)
        chunks.append(text[start:end])
        start = end - 400 if end < len(text) else end
    return chunks


def generate_flashcards_with_gemini(
    text: str,
    topic: str,
    difficulty: str,
    count: int,
) -> list[GeneratedFlashcardItem]:
    client = _get_client()
    settings = get_settings()
    chunks = _chunk_text(text)
    per_chunk = max(1, (count + len(chunks) - 1) // len(chunks))

    collected: list[GeneratedFlashcardItem] = []
    seen_hashes: set[str] = set()

    for chunk in chunks:
        prompt = (
            f"You are StudyMate AI, an expert educational tutor. "
            f"Analyze the following study material and create exactly {per_chunk} high-yield flashcards. "
            f"Target topic: '{topic}'. Preferred difficulty: '{difficulty}'. "
            f"Each flashcard must include: question, answer, simple_explanation (plain English), "
            f"example (concrete real-world example), topic, and difficulty (easy|medium|hard).\n\n"
            f"STUDY MATERIAL:\n{chunk}"
        )
        try:
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=GeneratedFlashcardBatch,
                    temperature=0.4,
                ),
            )
            payload = GeneratedFlashcardBatch.model_validate_json(response.text)
            for item in payload.flashcards:
                h = compute_content_hash(item.question, item.answer)
                if h not in seen_hashes:
                    seen_hashes.add(h)
                    collected.append(item)
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"Gemini flashcard generation failed: {exc}",
            ) from exc

    return collected[:count]


def generate_quiz_with_gemini(
    cards: list[dict],
    count: int,
) -> list[GeneratedQuizQuestion]:
    client = _get_client()
    settings = get_settings()
    context_lines = [
        f"- Topic: {c.get('topic', 'General')} | Q: {c['question']} | A: {c['answer']}"
        for c in cards[:25]
    ]
    prompt = (
        f"You are StudyMate AI. Based on the following flashcards, generate {count} multiple-choice "
        f"quiz questions. Each question must have exactly 4 distinct options, a valid correct_index (0-3), "
        f"a concise explanation of why the answer is correct, and a topic.\n\n"
        + "\n".join(context_lines)
    )
    try:
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GeneratedQuizBatch,
                temperature=0.4,
            ),
        )
        parsed = GeneratedQuizBatch.model_validate_json(response.text)
        return parsed.questions[:count]
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Gemini quiz generation failed: {exc}",
        ) from exc


def generate_meme_concept_with_gemini(
    question: str,
    answer: str,
    topic: str,
) -> GeneratedMemePayload:
    client = _get_client()
    settings = get_settings()
    prompt = (
        f"You are MemeMind inside StudyMate AI. Turn this study concept into a memorable, "
        f"humorous, student-friendly visual hook.\n"
        f"Topic: {topic}\nQuestion: {question}\nAnswer: {answer}\n\n"
        f"Return 2-3 safe educational image search keywords, a short witty caption, "
        f"and a clear 1-2 sentence explanation connecting the humor to the concept."
    )
    try:
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GeneratedMemePayload,
                temperature=0.7,
            ),
        )
        raw = json.loads(response.text)
        return GeneratedMemePayload.model_validate(raw)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Gemini MemeMind generation failed: {exc}",
        ) from exc
