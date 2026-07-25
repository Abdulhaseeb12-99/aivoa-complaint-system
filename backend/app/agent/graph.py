r"""
Builds the LangGraph StateGraph wiring together the nodes defined in nodes.py.

Graph shape:

    START -> intent_classifier ---(new_complaint / doc_extraction)---> extract_fields -> risk_reasoning -> merge_state -> respond -> END
                              \---(edit_complaint)-------------------> extract_fields -> risk_reasoning -> merge_state -> respond -> END
                               \--(general_question)-----------------------------------------------------> respond -> END
"""
from langgraph.graph import StateGraph, START, END

from app.agent.state import AgentState
from app.agent.nodes import (
    intent_classifier_node,
    extract_fields_node,
    risk_reasoning_node,
    merge_state_node,
    respond_node,
)


def _route_after_intent(state: AgentState) -> str:
    intent = state.get("intent", "new_complaint")
    if intent == "general_question":
        return "respond"
    return "extract_fields"


def build_graph():
    graph = StateGraph(AgentState)

    graph.add_node("intent_classifier", intent_classifier_node)
    graph.add_node("extract_fields", extract_fields_node)
    graph.add_node("risk_reasoning", risk_reasoning_node)
    graph.add_node("merge_state", merge_state_node)
    graph.add_node("respond", respond_node)

    graph.add_edge(START, "intent_classifier")
    graph.add_conditional_edges(
        "intent_classifier",
        _route_after_intent,
        {"extract_fields": "extract_fields", "respond": "respond"},
    )
    graph.add_edge("extract_fields", "risk_reasoning")
    graph.add_edge("risk_reasoning", "merge_state")
    graph.add_edge("merge_state", "respond")
    graph.add_edge("respond", END)

    return graph.compile()


# Compiled once at import time and reused across requests.
complaint_agent = build_graph()


def run_agent(current_complaint: dict, user_message: str = "", document_text: str | None = None) -> dict:
    """
    Convenience wrapper used by the FastAPI routes.
    Returns a dict with keys: reply, final_complaint, updated_fields, intent.
    """
    initial_state: AgentState = {
        "user_message": user_message,
        "document_text": document_text,
        "current_complaint": current_complaint,
        "retry_count": 0,
    }
    result = complaint_agent.invoke(initial_state)
    return {
        "reply": result.get("reply", ""),
        "final_complaint": result.get("final_complaint", current_complaint),
        "updated_fields": result.get("updated_fields", []),
        "intent": result.get("intent", ""),
    }
