from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.output_parsers import PydanticOutputParser
from agents.existing.schemas.prompt_schema import PromptSchema
from agents.existing.config import MODEL_NAME, TEMPERATURE
from agents.existing.utils.llm_safety import extract_json

llm = ChatGoogleGenerativeAI(
    model=MODEL_NAME,
    temperature=TEMPERATURE,
    convert_system_message_to_human=True
)


parser = PydanticOutputParser(pydantic_object=PromptSchema)

def parse_prompt(user_prompt: str) -> PromptSchema:
    prompt = f"""
Extract structured information from the user request.
If something is missing, infer conservatively.

{parser.get_format_instructions()}

User prompt:
{user_prompt}
"""
    response = llm.invoke(prompt)
    clean_json = extract_json(response.content)
    return parser.parse(clean_json)