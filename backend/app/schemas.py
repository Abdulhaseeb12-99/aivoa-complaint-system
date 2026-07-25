"""
Pydantic schemas used for API I/O and for LLM structured-output validation.
"""
from datetime import date, datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field


class ComplaintFields(BaseModel):
    """
    The editable "form" fields. Every field is optional because the LLM
    only returns a PATCH (the fields it is confident about / that changed),
    never the full object — this is what makes edits non-destructive.
    """
    complaint_source: Optional[str] = None
    customer_name: Optional[str] = None

    product_name: Optional[str] = None
    product_strength_grade: Optional[str] = None
    batch_lot_number: Optional[str] = None
    manufacturing_date: Optional[date] = None
    expiry_date: Optional[date] = None
    quantity_affected: Optional[float] = None
    quantity_unit: Optional[str] = None

    complaint_type: Optional[str] = None
    complaint_date: Optional[date] = None
    complaint_description: Optional[str] = None

    initial_severity: Optional[str] = None
    priority: Optional[str] = None

    suggested_next_action: Optional[str] = None
    risk_reasoning: Optional[str] = None


class ComplaintOut(ComplaintFields):
    id: UUID
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ChatMessageOut(BaseModel):
    id: UUID
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)


class ChatResponse(BaseModel):
    reply: str
    complaint: ComplaintOut
    updated_fields: list[str] = []


class CompletenessCheck(BaseModel):
    is_complete: bool
    missing_fields: list[str]


class DuplicateMatch(BaseModel):
    complaint_id: UUID
    product_name: Optional[str]
    batch_lot_number: Optional[str]
    similarity_reason: str

class ComplaintListItem(BaseModel):
    id: UUID
    product_name: Optional[str]
    customer_name: Optional[str]
    status: str
    priority: Optional[str]
    updated_at: datetime

    class Config:
        from_attributes = True