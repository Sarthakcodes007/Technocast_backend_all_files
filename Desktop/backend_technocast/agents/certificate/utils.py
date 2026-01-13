import json
import re
def extract_json(text: str):
    """
    Extracts the first valid JSON object or array from text.
    """
    if not text:
        raise ValueError("Empty response from LLM")

    # Remove markdown fences
    text = re.sub(r"```(?:json)?", "", text).strip("` \n")

    # Try direct parse
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Try to extract JSON array
    match = re.search(r"\[.*\]", text, re.DOTALL)
    if match:
        return json.loads(match.group())

    # Try to extract JSON object
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        return json.loads(match.group())

    raise ValueError(f"Could not extract JSON from LLM output:\n{text}")