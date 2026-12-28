import base64
import logging
from urllib.parse import quote
from fastapi import HTTPException, status
from google import genai
from google.genai import types
import httpx
from app.core.config import get_settings

logger = logging.getLogger("studymate.mememind")


def generate_meme_image(
    question: str,
    answer: str,
    topic: str,
    caption: str,
) -> tuple[str, str]:
    """
    Generate an actual educational meme / conceptual illustration.
    Uses Gemini native image generation first, then falls back to free Pollinations.ai AI image generation.
    """
    settings = get_settings()
    prompt = (
        f"Funny colorful neo-brutalist cartoon educational illustration for students. "
        f"Topic: {topic}. Concept: {question} -> {answer}. "
        f"Visual joke: {caption}. Thick black ink outlines, bright flat colors."
    )

    if settings.GEMINI_API_KEY:
        client = genai.Client(
            api_key=settings.GEMINI_API_KEY,
            http_options=types.HttpOptions(timeout=45000),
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

    # Free AI image generation fallback (no API key or billing required)
    try:
        encoded = quote(prompt[:400])
        url = f"https://image.pollinations.ai/prompt/{encoded}?width=1024&height=576&nologo=true"
        resp = httpx.get(url, timeout=45.0, follow_redirects=True)
        if resp.status_code == 200 and resp.content and resp.headers.get("content-type", "").startswith("image/"):
            mime = resp.headers.get("content-type", "image/jpeg").split(";")[0]
            b64 = base64.b64encode(resp.content).decode("ascii")
            logger.info("MemeMind image generated via Pollinations.ai")
            return f"data:{mime};base64,{b64}", "StudyMate AI Visuals"
    except Exception as exc:
        logger.warning("Pollinations.ai image generation failed: %s", type(exc).__name__)

    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail={
            "code": "IMAGE_GENERATION_FAILED",
            "message": "Could not generate a visual right now. Please try regenerating.",
        },
    )
