"""
Thin wrapper around the Groq client.

We primarily use `gemma2-9b-it` (fast + cheap, good enough for structured
extraction with careful prompting). `llama-3.3-70b-versatile` is kept as a
fallback for turns where gemma2-9b-it fails to return valid JSON twice in a
row, since the larger model tends to follow the "JSON only" instruction more
reliably.
"""
import json
import re

from groq import Groq

from app.config import settings

_client = Groq(api_key=settings.groq_api_key)


def _strip_code_fences(text: str) -> str:
    """LLMs sometimes wrap JSON in ```json ... ``` even when told not to."""
    text = text.strip()
    text = re.sub(r"^```(json)?", "", text, flags=re.IGNORECASE).strip()
    text = re.sub(r"```$", "", text).strip()
    return text


def call_llm(system_prompt: str, user_prompt: str, use_fallback: bool = False) -> str:
    """Plain text completion (used for the free-form chat reply)."""
    model = settings.groq_model_fallback if use_fallback else settings.groq_model
    response = _client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.3,
        max_tokens=1024,
    )
    return response.choices[0].message.content or ""


def call_llm_json(system_prompt: str, user_prompt: str, max_retries: int = 2) -> dict:
    """
    Calls the LLM expecting a strict JSON object back. Retries with an
    increasingly strict reminder, and escalates to the fallback model on the
    final attempt if gemma2-9b-it keeps failing to produce parseable JSON.
    """
    last_error = None
    for attempt in range(max_retries + 1):
        use_fallback = attempt == max_retries and max_retries > 0
        prompt = user_prompt
        if attempt > 0:
            prompt += (
                f"\n\nYour previous response could not be parsed as JSON "
                f"(error: {last_error}). Respond with ONLY a valid JSON object, "
                f"no markdown, no commentary, no code fences."
            )
        raw = call_llm(system_prompt, prompt, use_fallback=use_fallback)
        cleaned = _strip_code_fences(raw)
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError as e:
            last_error = str(e)
            continue

    # All attempts failed — return an empty patch rather than crashing the graph.
    return {}
