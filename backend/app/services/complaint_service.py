"""
Business logic around Complaint records that doesn't belong in the LangGraph
agent itself: persistence helpers, non-destructive merging, and the
duplicate-complaint bonus feature.
"""
from datetime import date, datetime
from difflib import SequenceMatcher

from sqlalchemy.orm import Session

from app.models import Complaint

FORM_FIELDS = [
    "complaint_source", "customer_name",
    "product_name", "product_strength_grade", "batch_lot_number",
    "manufacturing_date", "expiry_date", "quantity_affected", "quantity_unit",
    "complaint_type", "complaint_date", "complaint_description",
    "initial_severity", "priority",
    "suggested_next_action", "risk_reasoning",
]


def complaint_to_dict(complaint: Complaint) -> dict:
    result = {}
    for field in FORM_FIELDS:
        value = getattr(complaint, field)
        if isinstance(value, date):
            value = value.isoformat()
        result[field] = value
    return result


def _coerce_value(field: str, value):
    """Convert LLM-returned strings into the right Python type for a given field."""
    if value in (None, "", "null"):
        return None
    if field in ("manufacturing_date", "expiry_date", "complaint_date"):
        if isinstance(value, str):
            try:
                return datetime.strptime(value, "%Y-%m-%d").date()
            except ValueError:
                return None
        return value
    if field == "quantity_affected":
        try:
            return float(value)
        except (TypeError, ValueError):
            return None
    return value


def apply_patch(complaint: Complaint, patch: dict) -> list[str]:
    """
    Applies only the keys present in `patch` onto the complaint ORM object,
    leaving every other field untouched. Returns the list of fields that
    actually changed (for UI highlighting / chat replies).
    """
    changed = []
    for field, raw_value in patch.items():
        if field not in FORM_FIELDS:
            continue
        value = _coerce_value(field, raw_value)
        if value is None:
            continue
        current = getattr(complaint, field)
        if isinstance(current, date):
            current = current.isoformat()
        if value != current:
            setattr(complaint, field, value)
            changed.append(field)
    return changed


def find_potential_duplicates(db: Session, complaint: Complaint, limit: int = 5) -> list[dict]:
    """
    Simple heuristic duplicate detection (bonus feature): flags other
    complaints with a matching batch/lot number, or a very similar product
    name + same complaint type, excluding the complaint itself.
    """
    if not complaint.batch_lot_number and not complaint.product_name:
        return []

    candidates = (
        db.query(Complaint)
        .filter(Complaint.id != complaint.id)
        .order_by(Complaint.created_at.desc())
        .limit(200)
        .all()
    )

    matches = []
    for other in candidates:
        reason = None
        if (
            complaint.batch_lot_number
            and other.batch_lot_number
            and complaint.batch_lot_number.strip().lower() == other.batch_lot_number.strip().lower()
        ):
            reason = f"Same batch/lot number ({complaint.batch_lot_number})"
        elif complaint.product_name and other.product_name:
            similarity = SequenceMatcher(
                None, complaint.product_name.lower(), other.product_name.lower()
            ).ratio()
            if similarity > 0.85 and complaint.complaint_type == other.complaint_type:
                reason = f"Similar product ('{other.product_name}') with same complaint type"

        if reason:
            matches.append({
                "complaint_id": other.id,
                "product_name": other.product_name,
                "batch_lot_number": other.batch_lot_number,
                "similarity_reason": reason,
            })
        if len(matches) >= limit:
            break

    return matches


def check_completeness(complaint: Complaint) -> tuple[bool, list[str]]:
    """Bonus feature: quick mandatory-field completeness check (no LLM call needed)."""
    mandatory = [
        "complaint_source", "customer_name", "product_name",
        "product_strength_grade", "batch_lot_number", "complaint_type",
        "complaint_description", "initial_severity", "priority",
    ]
    missing = [f for f in mandatory if not getattr(complaint, f)]
    return (len(missing) == 0, missing)
