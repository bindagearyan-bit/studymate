import logging
import random
import httpx
from fastapi import HTTPException, status

logger = logging.getLogger("studymate.mememind")

_TEMPLATE_CACHE: list[str] = []


def encode_memegen_text(text: str) -> str:
    """Apply Memegen.link escaping rules."""
    t = (text or "").strip()
    if not t:
        return "_"
    t = t.replace("_", "__")
    t = t.replace("-", "--")
    t = t.replace("?", "~q")
    t = t.replace("%", "~p")
    t = t.replace("#", "~h")
    t = t.replace("/", "~s")
    t = t.replace(" ", "_")
    return t


def _get_memegen_templates() -> list[str]:
    global _TEMPLATE_CACHE
    if _TEMPLATE_CACHE:
        return _TEMPLATE_CACHE
    try:
        resp = httpx.get("https://api.memegen.link/templates/", timeout=10.0)
        if resp.status_code == 200:
            data = resp.json()
            ids = [t["id"] for t in data if isinstance(t, dict) and t.get("id")]
            if ids:
                _TEMPLATE_CACHE = ids[:60]
                return _TEMPLATE_CACHE
    except Exception as exc:
        logger.warning("Failed to fetch Memegen templates: %s", type(exc).__name__)
    return ["drake", "distracted", "buzz", "fry", "doge", "one-does-not-simply"]


_READABLE_TEMPLATES = ["drake", "fry", "buzz", "doge", "change", "two-buttons", "astronaut"]


def generate_meme_image(
    question: str,
    answer: str,
    topic: str,
    caption: str,
) -> tuple[str, str]:
    """
    Generate a topic-related educational meme using clean, readable Memegen.link templates.
    """
    template_id = random.choice(_READABLE_TEMPLATES)

    # Keep top/bottom text concise so it renders large and clearly visible
    words = (caption or f"{topic}: {answer}").strip().split()[:14]
    mid = max(1, len(words) // 2)
    top_text = " ".join(words[:mid])
    bottom_text = " ".join(words[mid:]) if len(words) > 1 else answer[:40]

    encoded_top = encode_memegen_text(top_text)
    encoded_bottom = encode_memegen_text(bottom_text)

    url = f"https://api.memegen.link/images/{template_id}/{encoded_top}/{encoded_bottom}.png?width=800"
    logger.info("MemeMind Memegen.link URL created with template=%s", template_id)
    return url, "Memegen.link (Topic Meme)"


def fetch_d3vd_memes() -> list[dict]:
    """
    Fetch real SFW memes from D3vd Meme API using full-resolution meme.url (never meme.preview).
    """
    allowed_ext = (".jpg", ".jpeg", ".png", ".gif")
    try:
        resp = httpx.get("https://meme-api.com/gimme/20", timeout=10.0)
        if resp.status_code != 200:
            return []
        memes = resp.json().get("memes", [])
        clean: list[dict] = []
        for m in memes:
            if not isinstance(m, dict) or m.get("nsfw"):
                continue
            url = (m.get("url") or "").strip()
            if not url.lower().endswith(allowed_ext):
                continue
            clean.append(
                {
                    "title": m.get("title") or "Meme",
                    "url": url,
                    "subreddit": m.get("subreddit") or "memes",
                }
            )
            if len(clean) >= 6:
                break
        return clean
    except Exception as exc:
        logger.warning("D3vd Meme API fetch failed: %s", type(exc).__name__)
        return []
