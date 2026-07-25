"""
All complaint-related API endpoints:

- POST   /complaints                    create a new (empty) complaint session
- GET    /complaints/{id}                fetch current complaint state
- GET    /complaints/{id}/messages       fetch chat history
- POST   /complaints/{id}/chat           natural-language log/edit tool
- POST   /complaints/{id}/upload         document extraction tool
- POST   /complaints/{id}/save           finalize/save the complaint (status change)
- POST   /complaints/{id}/reset          clear all fields back to empty
- GET    /complaints/{id}/completeness   bonus: completeness checker
- GET    /complaints/{id}/duplicates     bonus: duplicate complaint detection
"""
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Complaint, ChatMessage
from app.schemas import (
    ComplaintOut, ChatMessageOut, ChatRequest, ChatResponse,
    CompletenessCheck, DuplicateMatch,
)
from app.services.complaint_service import (
    complaint_to_dict, apply_patch, find_potential_duplicates, check_completeness,
)
from app.services.document_parser import extract_text
from app.agent.graph import run_agent

router = APIRouter(prefix="/complaints", tags=["complaints"])


def _get_complaint_or_404(db: Session, complaint_id: uuid.UUID) -> Complaint:
    complaint = db.get(Complaint, complaint_id)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint


@router.post("", response_model=ComplaintOut)
def create_complaint(db: Session = Depends(get_db)):
    complaint = Complaint()
    db.add(complaint)
    db.commit()
    db.refresh(complaint)
    return complaint


@router.get("/{complaint_id}", response_model=ComplaintOut)
def get_complaint(complaint_id: uuid.UUID, db: Session = Depends(get_db)):
    return _get_complaint_or_404(db, complaint_id)


@router.get("/{complaint_id}/messages", response_model=list[ChatMessageOut])
def get_messages(complaint_id: uuid.UUID, db: Session = Depends(get_db)):
    complaint = _get_complaint_or_404(db, complaint_id)
    return complaint.messages


def _run_turn_and_persist(
    db: Session, complaint: Complaint, user_message: str = "", document_text: str | None = None
) -> ChatResponse:
    if user_message:
        db.add(ChatMessage(complaint_id=complaint.id, role="user", content=user_message))

    current = complaint_to_dict(complaint)
    result = run_agent(current, user_message=user_message, document_text=document_text)

    changed_fields = apply_patch(complaint, result["final_complaint"])

    db.add(ChatMessage(complaint_id=complaint.id, role="assistant", content=result["reply"]))
    db.commit()
    db.refresh(complaint)

    return ChatResponse(
        reply=result["reply"],
        complaint=ComplaintOut.model_validate(complaint),
        updated_fields=changed_fields,
    )


@router.post("/{complaint_id}/chat", response_model=ChatResponse)
def chat_with_agent(complaint_id: uuid.UUID, payload: ChatRequest, db: Session = Depends(get_db)):
    complaint = _get_complaint_or_404(db, complaint_id)
    return _run_turn_and_persist(db, complaint, user_message=payload.message)


@router.post("/{complaint_id}/upload", response_model=ChatResponse)
async def upload_document(
    complaint_id: uuid.UUID, file: UploadFile = File(...), db: Session = Depends(get_db)
):
    complaint = _get_complaint_or_404(db, complaint_id)
    file_bytes = await file.read()

    max_size = 10 * 1024 * 1024  # 10MB, per the reference UI
    if len(file_bytes) > max_size:
        raise HTTPException(status_code=413, detail="File exceeds 10MB limit")

    try:
        document_text = extract_text(file.filename or "upload.txt", file_bytes)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Could not parse document: {exc}")

    if not document_text.strip():
        raise HTTPException(status_code=422, detail="No extractable text found in document")

    return _run_turn_and_persist(db, complaint, user_message="", document_text=document_text)


@router.post("/{complaint_id}/save", response_model=ComplaintOut)
def save_complaint(complaint_id: uuid.UUID, db: Session = Depends(get_db)):
    complaint = _get_complaint_or_404(db, complaint_id)
    complaint.status = "Under Investigation"
    db.commit()
    db.refresh(complaint)
    return complaint


@router.post("/{complaint_id}/reset", response_model=ComplaintOut)
def reset_complaint(complaint_id: uuid.UUID, db: Session = Depends(get_db)):
    complaint = _get_complaint_or_404(db, complaint_id)
    from app.services.complaint_service import FORM_FIELDS
    for field in FORM_FIELDS:
        setattr(complaint, field, None)
    complaint.status = "Pending Triage"
    db.commit()
    db.refresh(complaint)
    return complaint


@router.get("/{complaint_id}/completeness", response_model=CompletenessCheck)
def completeness(complaint_id: uuid.UUID, db: Session = Depends(get_db)):
    complaint = _get_complaint_or_404(db, complaint_id)
    is_complete, missing = check_completeness(complaint)
    return CompletenessCheck(is_complete=is_complete, missing_fields=missing)


@router.get("/{complaint_id}/duplicates", response_model=list[DuplicateMatch])
def duplicates(complaint_id: uuid.UUID, db: Session = Depends(get_db)):
    complaint = _get_complaint_or_404(db, complaint_id)
    matches = find_potential_duplicates(db, complaint)
    return matches

@router.get("", response_model=list[ComplaintOut])
def list_complaints(db: Session = Depends(get_db)):
    complaints = (
        db.query(Complaint)
        .order_by(Complaint.updated_at.desc())
        .all()
    )

    return complaints