import json
from google import genai
from core.config import GEMINI_API_KEY

client = genai.Client(api_key=GEMINI_API_KEY)

def run_planner(topic: str) -> list[str]:
    prompt = f"""
    You are a Research Planner Agent.
    Break the following topic into exactly 3 focused, high-impact web search queries to gather comprehensive and up-to-date information.
    Topic: "{topic}"

    Return ONLY a valid JSON list of 3 strings. Example: ["query 1", "query 2", "query 3"]
    """
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
    )
    
    text = response.text.strip().replace("```json", "").replace("```", "").strip()
    try:
        queries = json.loads(text)
        if isinstance(queries, list) and len(queries) > 0:
            return queries[:3]
    except Exception:
        pass
    return [topic, f"{topic} latest trends", f"{topic} challenges and future"]