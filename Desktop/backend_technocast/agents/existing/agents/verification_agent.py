from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.output_parsers import PydanticOutputParser
from agents.existing.schemas.company_schema import CompanySchema
from agents.existing.config import MODEL_NAME, TEMPERATURE

llm = ChatGoogleGenerativeAI(
    model=MODEL_NAME,
    temperature=TEMPERATURE,
    convert_system_message_to_human=True
)


parser = PydanticOutputParser(pydantic_object=CompanySchema)

def verify_and_enrich(company, parsed_prompt):
    prompt = f"""
Using ONLY the provided content, extract structured company information.
If any field is not explicitly stated, return "Not disclosed".

Content:
{company['content']}

Evidence URL:
{company['url']}

{parser.get_format_instructions()}
"""

    response = llm.invoke(prompt)
    data = parser.parse(response.content)

    data.match_score = compute_match_score(data, parsed_prompt)
    data.evidence_urls = [company["url"]]

    return data


def compute_match_score(company, parsed_prompt):
    score = 0.0

    if parsed_prompt.product_category.lower() in company.product_category.lower():
        score += 0.3
    if parsed_prompt.geography.lower() in company.geography.lower():
        score += 0.3
    if parsed_prompt.target_customer_segment.lower() in company.target_customer_segment.lower():
        score += 0.2

    score += 0.2  # baseline relevance from Tavily

    return round(score, 2)
