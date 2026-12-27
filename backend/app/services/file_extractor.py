import io
from fastapi import HTTPException, UploadFile, status
import fitz  # PyMuPDF
from docx import Document

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
ALLOWED_MIME_PREFIXES = {
    ".pdf": {"application/pdf"},
    ".docx": {
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/octet-stream",
        "application/zip",
    },
    ".txt": {"text/plain", "application/octet-stream"},
}


async def extract_text_from_upload(file: UploadFile, max_bytes: int) -> tuple[str, str]:
    """Validate and extract clean text from PDF, DOCX, or TXT uploads."""
    filename = (file.filename or "").strip()
    ext = ""
    for candidate in ALLOWED_EXTENSIONS:
        if filename.lower().endswith(candidate):
            ext = candidate
            break

    if not ext:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file extension. Allowed types: .pdf, .docx, .txt.",
        )

    content_type = (file.content_type or "").lower()
    if content_type and content_type not in ALLOWED_MIME_PREFIXES[ext]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid MIME type '{content_type}' for {ext} file.",
        )

    raw = await file.read()
    if not raw:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )
    if len(raw) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum size of {max_bytes // (1024 * 1024)} MB.",
        )

    try:
        if ext == ".pdf":
            if not raw.startswith(b"%PDF"):
                raise HTTPException(status_code=400, detail="Corrupted or invalid PDF file.")
            text_parts: list[str] = []
            with fitz.open(stream=raw, filetype="pdf") as doc:
                for page in doc:
                    page_text = page.get_text("text")
                    if page_text:
                        text_parts.append(page_text.strip())
            extracted = "\n\n".join(text_parts).strip()

        elif ext == ".docx":
            doc = Document(io.BytesIO(raw))
            paragraphs = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
            extracted = "\n\n".join(paragraphs).strip()

        else:  # .txt
            try:
                extracted = raw.decode("utf-8").strip()
            except UnicodeDecodeError:
                extracted = raw.decode("latin-1", errors="replace").strip()

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not parse file. The file may be corrupted or encrypted.",
        ) from exc

    if len(extracted) < 20:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Not enough readable text found in the uploaded file.",
        )

    return extracted, ext.lstrip(".")
