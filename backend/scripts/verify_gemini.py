"""Minimal live Gemini API verification script (never prints secrets)."""
import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.config import get_settings
from app.services.gemini_service import (
    _get_client,
    generate_flashcards_with_gemini,
    generate_meme_concept_with_gemini,
    generate_quiz_with_gemini,
)
from app.services.mememind_service import find_licensed_educational_visual


async def main():
    settings = get_settings()
    print(f"Configured model: {settings.GEMINI_MODEL}")

    client = _get_client()
    simple = client.models.generate_content(
        model=settings.GEMINI_MODEL,
        contents="Reply with exactly: OK",
    )
    print(f"Simple text generation: {(simple.text or '').strip()}")

    cards = generate_flashcards_with_gemini(
        text="Mitochondria generate ATP through oxidative phosphorylation in eukaryotic cells.",
        topic="Biology",
        difficulty="easy",
        count=1,
    )
    print(f"Flashcard generation: OK ({len(cards)} card, topic={cards[0].topic}, difficulty={cards[0].difficulty})")

    quiz = generate_quiz_with_gemini(
        cards=[{"topic": cards[0].topic, "question": cards[0].question, "answer": cards[0].answer}],
        count=1,
    )
    print(f"Quiz generation: OK ({len(quiz)} question, options={len(quiz[0].options)})")

    meme = generate_meme_concept_with_gemini(
        question=cards[0].question,
        answer=cards[0].answer,
        topic=cards[0].topic,
    )
    img_url, _, is_fallback = await find_licensed_educational_visual(meme.keywords)
    print(f"MemeMind generation: OK (keywords={meme.keywords}, fallback={is_fallback}, has_image={bool(img_url)})")


if __name__ == "__main__":
    asyncio.run(main())
