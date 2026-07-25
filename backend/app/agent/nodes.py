"""
LangGraph node implementations.

Each node takes the AgentState dict and returns a partial dict of updates
(standard LangGraph convention).
"""
import json

from app.agent.llm import call_llm, call_llm_json
from app.agent.prompts import (
    INTENT_SYSTEM_PROMPT,
    EXTRACTION_SYSTEM_PROMPT,
    RISK_SYSTEM_PROMPT,
    REPLY_SYSTEM_PROMPT,
)
from app.agent.state import AgentState


def intent_classifier_node(state: AgentState) -> dict:
    has_existing_data = any(
        v for k, v in state.get("current_complaint", {}).items()
        if k not in ("suggested_next_action", "risk_reasoning")
    )

    # Document uploads always go straight to extraction, no need to ask the LLM.
    if state.get("document_text"):
        return {"intent": "doc_extraction"}

    user_prompt = (
        f"Current complaint has existing data: {has_existing_data}\n"
        f"User message: {state.get('user_message', '')}"
    )
    result = call_llm_json(INTENT_SYSTEM_PROMPT, user_prompt)
    intent = result.get("intent", "new_complaint")
    if intent not in ("new_complaint", "edit_complaint", "general_question"):
        intent = "new_complaint" if not has_existing_data else "edit_complaint"
    return {"intent": intent}


def extract_fields_node(state: AgentState) -> dict:
    current = state.get("current_complaint", {})
    new_input_parts = []
    if state.get("user_message"):
        new_input_parts.append(f"CHAT MESSAGE:\n{state['user_message']}")
    if state.get("document_text"):
        new_input_parts.append(f"DOCUMENT TEXT:\n{state['document_text']}")
    new_input = "\n\n".join(new_input_parts)

    user_prompt = (
        f"CURRENT COMPLAINT STATE (JSON):\n{json.dumps(current, default=str)}\n\n"
        f"NEW INPUT:\n{new_input}"
    )
    patch = call_llm_json(EXTRACTION_SYSTEM_PROMPT, user_prompt)
    # Guard against the LLM nesting things or returning non-dict junk
    if not isinstance(patch, dict):
        patch = {}
    return {"extracted_patch": patch}


def risk_reasoning_node(state: AgentState) -> dict:
    current = state.get("current_complaint", {})
    patch = state.get("extracted_patch", {})
    merged_preview = {**current, **patch}

    # Skip the extra LLM call if we still don't have enough to reason about.
    if not merged_preview.get("product_name") or not (
        merged_preview.get("complaint_description") or merged_preview.get("complaint_type")
    ):
        return {"risk_patch": {}}

    user_prompt = f"Complaint details so far (JSON):\n{json.dumps(merged_preview, default=str)}"
    risk_patch = call_llm_json(RISK_SYSTEM_PROMPT, user_prompt)
    if not isinstance(risk_patch, dict):
        risk_patch = {}
    return {"risk_patch": risk_patch}


def merge_state_node(state: AgentState) -> dict:
    current = state.get("current_complaint", {})
    extracted = state.get("extracted_patch", {})
    risk = state.get("risk_patch", {})

    final = {**current}
    updated_fields = []
    for patch in (extracted, risk):
        for key, value in patch.items():
            if value in (None, "", "null"):
                continue
            if final.get(key) != value:
                final[key] = value
                updated_fields.append(key)

    return {"final_complaint": final, "updated_fields": updated_fields}


def respond_node(state: AgentState) -> dict:
    intent = state.get("intent")

    if intent == "general_question":
        reply = call_llm(
            "You are AIVOA, a helpful pharmaceutical QA complaint assistant. "
            "Answer the user's question conversationally, using the current complaint "
            "context if relevant. Keep it brief.",
            f"Current complaint (JSON): {json.dumps(state.get('current_complaint', {}), default=str)}\n\n"
            f"User question: {state.get('user_message', '')}",
        )
        return {"reply": reply}

    updated_fields = state.get("updated_fields", [])
    if not updated_fields:
        return {
            "reply": (
                "I didn't find any new complaint details in that message — could you "
                "share a bit more (product, batch number, or what went wrong)?"
            )
        }

    user_prompt = (
        f"Fields just updated: {', '.join(updated_fields)}\n"
        f"Updated values (JSON): {json.dumps(state.get('final_complaint', {}), default=str)}"
    )
    reply = call_llm(REPLY_SYSTEM_PROMPT, user_prompt)
    return {"reply": reply}
