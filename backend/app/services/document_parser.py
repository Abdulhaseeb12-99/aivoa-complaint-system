"""
Extracts plain text from uploaded complaint documents.

Per the assignment, production-grade OCR is NOT required — these are
straightforward text-layer extractors for PDF/DOCX/TXT/EML.
"""
import email
from email import policy
from io import BytesIO

import pdfplumber
from docx import Document


def extract_text(filename: str, file_bytes: bytes) -> str:
    lower = filename.lower()

    if lower.endswith(".pdf"):
        return _extract_pdf(file_bytes)
    if lower.endswith(".docx"):
        return _extract_docx(file_bytes)
    if lower.endswith(".eml"):
        return _extract_eml(file_bytes)
    # .txt and anything else we can decode as plain text
    return file_bytes.decode("utf-8", errors="ignore")


def _extract_pdf(file_bytes: bytes) -> str:
    text_parts = []
    with pdfplumber.open(BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text() or ""
            text_parts.append(page_text)
    return "\n".join(text_parts).strip()


def _extract_docx(file_bytes: bytes) -> str:
    doc = Document(BytesIO(file_bytes))
    return "\n".join(p.text for p in doc.paragraphs).strip()


def _extract_eml(file_bytes: bytes) -> str:
    msg = email.message_from_bytes(file_bytes, policy=policy.default)
    subject = msg.get("subject", "")
    sender = msg.get("from", "")

    body = ""
    if msg.is_multipart():
        for part in msg.walk():
            if part.get_content_type() == "text/plain":
                body = part.get_content()
                break
    else:
        body = msg.get_content()

    return f"From: {sender}\nSubject: {subject}\n\n{body}".strip()
