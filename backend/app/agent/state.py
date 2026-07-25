"""
Shared state object threaded through every LangGraph node.
"""
from typing import Optional, TypedDict


class AgentState(TypedDict, total=False):
    # Input
    user_message: str                 # latest chat message from the user (may be empty for pure doc uploads)
    document_text: Optional[str]      # raw text extracted from an uploaded document, if any

    # Working memory
    current_complaint: dict           # the complaint fields BEFORE this turn
    intent: str                       # "new_complaint" | "edit_complaint" | "doc_extraction" | "general_question"
    extracted_patch: dict             # fields the extraction node wants to change
    risk_patch: dict                  # severity / priority / next action / reasoning
    updated_fields: list[str]         # union of extracted_patch + risk_patch keys, for UI highlighting

    # Output
    final_complaint: dict             # current_complaint merged with patches
    reply: str                        # natural language reply to show in the chat log

    # Error handling
    retry_count: int
    error: Optional[str]
