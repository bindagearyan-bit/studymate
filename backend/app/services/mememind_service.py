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
    Generate an actual educational meme / conceptual illustration using Imagen 3.
    Returns (data_url, attribution). Raises HTTPException on failure (never fakes success).
    """
    settings = get_settings()
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"code": "IMAGE_AUTH_ERROR", "message": "Image generation service is not configured."},
        )

    prompt = (
        f"A clean, funny, colorful neo-brutalist cartoon educational illustration for students. "
        f"Topic: {topic}. Concept: {question} -> {answer}. "
        f"Visual joke/analogy: {caption}. "
        f"Thick black ink outlines, bright flat colors (cream, yellow, sky blue, coral), "
        f"expressive characters, no illegible tiny text."
    )

    client = genai.Client(
        api_key=settings.GEMINI_API_KEY,
        http_options=types.HttpOptions(timeout=60000),
    )

    try:
        result = client.models.generate_images(
            model="imagen-3.0-generate-002",
            prompt=prompt,
            config=types.GenerateImagesConfig(
                number_of_images=1,
                aspect_ratio="16:9",
                output_mime_type="image/jpeg",
            ),
        )
        if not result or not result.generated_images:
            raise RuntimeError("No image returned by Imagen 3.")
        img_bytes = result.generated_images[0].image.image_bytes
        b64 = base64.b64encode(img_bytes).decode("ascii")
        return f"data:image/jpeg;base64,{b64}", "StudyMate AI Visuals"
    except HTTPException:
        raise
    except Exception as exc:
        logger.warning("MemeMind image generation failed: %s", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail={
                "code": "IMAGE_GENERATION_FAILED",
                "message": "Could not generate a visual right now. Please try regenerating.",
            },
        ) from exc
