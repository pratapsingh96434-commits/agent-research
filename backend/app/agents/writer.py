from google import genai
from core.config import GEMINI_API_KEY

client = genai.Client(api_key=GEMINI_API_KEY)

def run_writer(topic: str, research_notes: str) -> str:
    prompt = f"""
    You are an Expert Technical Research Writer Agent.
    Write a comprehensive, well-structured research report in Markdown format on the topic: "{topic}"

    Use ONLY the following live web research notes to ground your facts:
    {research_notes}

    Structure your report with:
    - # Title
    - ## Executive Summary
    - ## Key Findings & Analysis (with bullet points and bold terms)
    - ## Current Trends & Real-World Impact
    - ## Challenges & Future Outlook
    - ## References (include clickable Markdown links [Title](URL) from the notes)
    """
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
    )
    return response.text