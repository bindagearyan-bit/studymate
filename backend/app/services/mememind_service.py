import base64
import logging
from fastapi import HTTPException, status
from google import genai
from google.genai import types
from app.core.config import get_settings

logger = logging.getLogger("studymate.mememind")


def generate_meme_image(
    question: str,
    answer: str,
    topic: str,
    caption: str,
) -> tuple[str, str]:
    """
    Generate an actual educational meme / conceptual illustration using Gemini native image generation.
    Returns (data_url, attribution). Raises HTTPException on failure.
    """
    settings = get_settings()
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"code": "IMAGE_AUTH_ERROR", "message": "Image generation service is not configured."},
        )

    prompt = (
        f"Create a clean, funny, colorful neo-brutalist cartoon educational illustration for students. "
        f"Topic: {topic}. Concept: {question} -> {answer}. "
        f"Visual joke/analogy: {caption}. "
        f"Thick black ink outlines, bright flat colors (cream, yellow, sky blue, coral), "
        f"expressive characters, no illegible tiny text."
    )

    client = genai.Client(
        api_key=settings.GEMINI_API_KEY,
        http_options=types.HttpOptions(timeout=60000),
    )

    for model_name in ("gemini-2.5-flash-image", "gemini-3.1-flash-lite-image"):
        try:
            result = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(response_modalities=["IMAGE"]),
            )
            parts = (
                result.candidates[0].content.parts
                if result and result.candidates and result.candidates[0].content
                else []
            )
            for part in parts:
                if getattr(part, "inline_data", None) and part.inline_data.data:
                    mime = part.inline_data.mime_type or "image/png"
                    b64 = base64.b64encode(part.inline_data.data).decode("ascii")
                    logger.info("MemeMind image generated with model=%s", model_name)
                    return f"data:{mime};base64,{b64}", "StudyMate AI Visuals"
        except Exception as exc:
            logger.warning("MemeMind image model=%s failed: %s", model_name, type(exc).__name__)
            continue

    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail={
            "code": "IMAGE_GENERATION_FAILED",
            "message": "Could not generate a visual right now. Please try regenerating.",
        },
    )
