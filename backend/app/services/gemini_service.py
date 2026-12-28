import hashlib
import json
import logging
import re
from fastapi import HTTPException, status
from google import genai
from google.genai import types
from pydantic import ValidationError
from app.core.config import get_settings
from app.schemas.domain import (
    GeneratedFlashcardBatch,
    GeneratedFlashcardItem,
    GeneratedMemePayload,
    GeneratedQuizBatch,
    GeneratedQuizQuestion,
)

logger = logging.getLogger("studymate.gemini")
MAX_CHUNK_CHARS = 12000


def compute_content_hash(question: str, answer: str) -> str:
    normalized = f"{question.strip().lower()}::{answer.strip().lower()}"
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def _ai_error(code: str, message: str, http_status: int) -> HTTPException:
    return HTTPException(status_code=http_status, detail={"code": code, "message": message})


def _get_client() -> genai.Client:
    settings = get_settings()
    if not settings.GEMINI_API_KEY:
        raise _ai_error(
            "GEMINI_AUTH_ERROR",
            "Gemini API key is not configured on the backend.",
            status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    return genai.Client(
        api_key=settings.GEMINI_API_KEY,
        http_options=types.HttpOptions(timeout=60000),
    )


def _chunk_text(text: str, chunk_size: int = MAX_CHUNK_CHARS) -> list[str]:
    if len(text) <= chunk_size:
        return [text]
    chunks: list[str] = []
    start = 0
    while start < len(text) and len(chunks) < 4:
        end = min(len(text), start + chunk_size)
        chunks.append(text[start:end])
        start = end - 400 if end < len(text) else end
    return chunks


def _strip_code_fences(raw_text: str) -> str:
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


def _handle_gemini_error(exc: Exception, operation: str, model: str, request_id: str = "-") -> HTTPException:
    if isinstance(exc, (ValidationError, json.JSONDecodeError)):
        logger.warning("request_id=%s stage=%s model=%s error_category=INVALID_AI_RESPONSE", request_id, operation, model)
        return _ai_error(
            "INVALID_AI_RESPONSE",
            "The AI model returned an invalid response format. Please retry.",
            status.HTTP_502_BAD_GATEWAY,
        )
    msg = str(exc).lower()
    if "api_key_invalid" in msg or "api key not valid" in msg or "401" in msg or "403" in msg or "permission_denied" in msg:
        logger.error("request_id=%s stage=%s model=%s error_category=GEMINI_AUTH_ERROR", request_id, operation, model)
        return _ai_error(
            "GEMINI_AUTH_ERROR",
            "The Gemini API key is invalid or unauthorized.",
            status.HTTP_502_BAD_GATEWAY,
        )
    if "resource_exhausted" in msg or "quota" in msg:
        logger.warning("request_id=%s stage=%s model=%s error_category=GEMINI_QUOTA_ERROR", request_id, operation, model)
        return _ai_error(
            "GEMINI_QUOTA_ERROR",
            "AI generation is temporarily unavailable because the API usage limit has been reached.",
            status.HTTP_429_TOO_MANY_REQUESTS,
        )
    if "429" in msg or "rate" in msg:
        logger.warning("request_id=%s stage=%s model=%s error_category=GEMINI_RATE_LIMIT", request_id, operation, model)
        return _ai_error(
            "GEMINI_RATE_LIMIT",
            "Too many AI requests right now. Please wait a moment and retry.",
            status.HTTP_429_TOO_MANY_REQUESTS,
        )
    if "timeout" in msg or "timed out" in msg or "deadline" in msg:
        logger.warning("request_id=%s stage=%s model=%s error_category=GEMINI_TIMEOUT", request_id, operation, model)
        return _ai_error(
            "GEMINI_TIMEOUT",
            "AI generation is taking longer than expected. Please try again.",
            status.HTTP_504_GATEWAY_TIMEOUT,
        )
    logger.error("request_id=%s stage=%s model=%s error_category=GEMINI_UNAVAILABLE", request_id, operation, model)
    return _ai_error(
        "GEMINI_UNAVAILABLE",
        "The AI service is temporarily unavailable. Please try again.",
        status.HTTP_502_BAD_GATEWAY,
    )


def _generate_with_fallback(
    client: genai.Client,
    primary_model: str,
    fallback_model: str,
    contents: str,
    config: types.GenerateContentConfig,
    operation: str,
    request_id: str,
):
    models_to_try = [primary_model]
    if fallback_model and fallback_model != primary_model:
        models_to_try.append(fallback_model)

    last_exc: Exception | None = None
    for idx, model_name in enumerate(models_to_try):
        try:
            resp = client.models.generate_content(model=model_name, contents=contents, config=config)
            logger.info("request_id=%s stage=%s model_used=%s fallback=%s", request_id, operation, model_name, idx > 0)
            return resp
        except Exception as exc:
            last_exc = exc
            msg = str(exc).lower()
            should_fallback = idx == 0 and len(models_to_try) > 1 and (
                "503" in msg or "unavailable" in msg or "404" in msg or "not found" in msg
            )
            if should_fallback:
                logger.warning(
                    "request_id=%s stage=%s primary_model=%s unavailable, trying fallback=%s",
                    request_id,
                    operation,
                    model_name,
                    models_to_try[1],
                )
                continue
            raise _handle_gemini_error(exc, operation, model_name, request_id) from exc

    raise _handle_gemini_error(last_exc or RuntimeError("Gemini failed"), operation, models_to_try[-1], request_id)


def generate_flashcards_with_gemini(
    text: str,
    topic: str,
    difficulty: str,
    count: int,
    request_id: str = "-",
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
            response = _generate_with_fallback(
                client=client,
                primary_model=settings.GEMINI_MODEL,
                fallback_model=settings.GEMINI_FALLBACK_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=GeneratedFlashcardBatch,
                    temperature=0.4,
                ),
                operation="flashcard_generation",
                request_id=request_id,
            )
            if not response or not response.text:
                raise _ai_error(
                    "INVALID_AI_RESPONSE",
                    "The AI model returned an empty response. Please retry.",
                    status.HTTP_502_BAD_GATEWAY,
                )
            cleaned = _strip_code_fences(response.text)
            payload = GeneratedFlashcardBatch.model_validate_json(cleaned)
            for item in payload.flashcards:
                if not item.question.strip() or not item.answer.strip():
                    continue
                h = compute_content_hash(item.question, item.answer)
                if h not in seen_hashes:
                    seen_hashes.add(h)
                    collected.append(item)
        except HTTPException:
            raise
        except Exception as exc:
            raise _handle_gemini_error(exc, "flashcard_generation", settings.GEMINI_MODEL, request_id) from exc

    if not collected:
        raise _ai_error(
            "INVALID_AI_RESPONSE",
            "No valid flashcards could be generated from this content. Please try again.",
            status.HTTP_502_BAD_GATEWAY,
        )

    return collected[:count]


def generate_quiz_with_gemini(
    cards: list[dict],
    count: int,
    request_id: str = "-",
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
        response = _generate_with_fallback(
            client=client,
            primary_model=settings.GEMINI_MODEL,
            fallback_model=settings.GEMINI_FALLBACK_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GeneratedQuizBatch,
                temperature=0.4,
            ),
            operation="quiz_generation",
            request_id=request_id,
        )
        if not response or not response.text:
            raise _ai_error(
                "INVALID_AI_RESPONSE",
                "The AI model returned an empty quiz response.",
                status.HTTP_502_BAD_GATEWAY,
            )
        cleaned = _strip_code_fences(response.text)
        parsed = GeneratedQuizBatch.model_validate_json(cleaned)
        return parsed.questions[:count]
    except HTTPException:
        raise
    except Exception as exc:
        raise _handle_gemini_error(exc, "quiz_generation", settings.GEMINI_MODEL, request_id) from exc


def generate_meme_concept_with_gemini(
    question: str,
    answer: str,
    topic: str,
    request_id: str = "-",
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
        response = _generate_with_fallback(
            client=client,
            primary_model=settings.GEMINI_MODEL,
            fallback_model=settings.GEMINI_FALLBACK_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GeneratedMemePayload,
                temperature=0.7,
            ),
            operation="mememind_generation",
            request_id=request_id,
        )
        if not response or not response.text:
            raise _ai_error(
                "INVALID_AI_RESPONSE",
                "The AI model returned an empty MemeMind response.",
                status.HTTP_502_BAD_GATEWAY,
            )
        cleaned = _strip_code_fences(response.text)
        raw = json.loads(cleaned)
        return GeneratedMemePayload.model_validate(raw)
    except HTTPException:
        raise
    except Exception as exc:
        raise _handle_gemini_error(exc, "mememind_generation", settings.GEMINI_MODEL, request_id) from exc
