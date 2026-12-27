import httpx


async def find_licensed_educational_visual(keywords: list[str]) -> tuple[str | None, str | None, bool]:
    """
    Search Wikimedia Commons for a CC/public-domain educational image matching keywords.
    Never scrapes Instagram or Pinterest. Returns (image_url, attribution, is_fallback).
    """
    query = " ".join(keywords[:3]).strip()
    if not query:
        return None, None, True

    url = "https://commons.wikimedia.org/w/api.php"
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrnamespace": 6,
        "gsrlimit": 3,
        "prop": "imageinfo",
        "iiprop": "url|mime",
    }
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(url, params=params, headers={"User-Agent": "StudyMateAI/1.0"})
            if resp.status_code != 200:
                return None, None, True
            data = resp.json()
            pages = data.get("query", {}).get("pages", {})
            for page in pages.values():
                info_list = page.get("imageinfo") or []
                if info_list:
                    info = info_list[0]
                    mime = info.get("mime", "")
                    img_url = info.get("url")
                    if img_url and mime.startswith("image/"):
                        return img_url, "Wikimedia Commons (CC / Public Domain)", False
    except Exception:
        pass

    return None, None, True
