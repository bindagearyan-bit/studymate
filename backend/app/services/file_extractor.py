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


def _doc_error(code: str, message: str, http_status: int = status.HTTP_400_BAD_REQUEST) -> HTTPException:
    return HTTPException(status_code=http_status, detail={"code": code, "message": message})


async def extract_text_from_upload(file: UploadFile, max_bytes: int) -> tuple[str, str, int]:
    """Validate and extract clean text from PDF, DOCX, or TXT uploads. Returns (text, ext, page_count)."""
    filename = (file.filename or "").strip()
    ext = ""
    for candidate in ALLOWED_EXTENSIONS:
        if filename.lower().endswith(candidate):
            ext = candidate
            break

    if not ext:
        raise _doc_error("UNSUPPORTED_FILE", "Unsupported file type. Please upload a PDF, DOCX, or TXT file.")

    content_type = (file.content_type or "").lower()
    if content_type and content_type not in ALLOWED_MIME_PREFIXES[ext]:
        raise _doc_error("UNSUPPORTED_FILE", f"Invalid MIME type '{content_type}' for {ext} file.")

    raw = await file.read()
    if not raw:
        raise _doc_error("DOCUMENT_EMPTY", "The uploaded file is empty.")
    if len(raw) > max_bytes:
        raise _doc_error(
            "DOCUMENT_TOO_LARGE",
            f"File exceeds the maximum supported size of {max_bytes // (1024 * 1024)} MB.",
            status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
        )

    page_count = 1
    try:
        if ext == ".pdf":
            if not raw.startswith(b"%PDF"):
                raise _doc_error("DOCUMENT_INVALID", "Corrupted or invalid PDF file.")
            text_parts: list[str] = []
            with fitz.open(stream=raw, filetype="pdf") as doc:
                page_count = len(doc)
                for page in doc:
                    page_text = page.get_text("text")
                    if page_text and page_text.strip():
                        text_parts.append(page_text.strip())
            extracted = "\n\n".join(text_parts).strip()
            if page_count > 0 and len(extracted) < 20:
                raise _doc_error(
                    "DOCUMENT_EMPTY",
                    "No selectable text was found in this PDF. It appears to be a scanned/image PDF (OCR required).",
                )

        elif ext == ".docx":
            doc = Document(io.BytesIO(raw))
            parts = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
            for table in doc.tables:
                for row in table.rows:
                    row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                    if row_text:
                        parts.append(row_text)
            extracted = "\n\n".join(parts).strip()

        else:  # .txt
            try:
                extracted = raw.decode("utf-8").strip()
            except UnicodeDecodeError:
                extracted = raw.decode("latin-1", errors="replace").strip()

    except HTTPException:
        raise
    except Exception as exc:
        raise _doc_error(
            "DOCUMENT_INVALID",
            "Could not parse this file. It may be corrupted or password-protected.",
        ) from exc

    if len(extracted) < 20:
        raise _doc_error(
            "DOCUMENT_EMPTY",
            "We couldn't extract enough readable text from this document.",
        )

    return extracted, ext.lstrip("."), page_count
