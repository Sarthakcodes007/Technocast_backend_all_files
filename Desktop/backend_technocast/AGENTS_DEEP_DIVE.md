# Deep Dive Technical Report: Financial & Market Analysis Agents

This document provides an in-depth technical analysis of the **Financial Intelligence Agent** and the **New Market Analysis Agent**. It covers their internal architecture, data flow, core logic, and technology stacks.
---

## 1. Financial Intelligence Agent
**Directory:** `agent_transfer_financial_agent`
**Primary Language:** Python  
**Entry Point:** `src/services/python_engine/agent.py`


### 1.1 Architecture: Stateful Intelligence Graph
The agent operates as a stateful graph (likely powered by **LangGraph** concepts) where data is accumulated in a shared state object `InvestmentIntelligenceState`. This allows for complex, multi-step reasoning where subsequent steps depend on the data gathered in previous ones.

#### The State Object (`InvestmentIntelligenceState`)
The core data structure tracking the request lifecycle:
```python
class InvestmentIntelligenceState(TypedDict, total=False):
    run_id: str                 # Unique execution ID
    status: str                 # Current status
    user_query: str             # Original input
    geography: str              # e.g., "India"
    time_horizon: str           # e.g., "mid" (mid-term)
    
    # Intelligence Layers
    semantic: Dict              # Query classification (Intent understanding)
    entity: Dict                # Resolved entity details (Ticker, Public/Private status)
    routing: Dict               # Execution plan (Which tools to run)
    
    # Data Buckets
    market_data: Dict           # Stock prices, Market Cap (Polygon/Alpha Vantage)
    news_data: Dict             # News articles and sentiment
    web_data: Dict              # General web search results
    research_data: Dict         # Deep dive reports
    patent_data: Dict           # IP and innovation data
    signals: Dict               # Synthesized trading/investment signals
    final_briefing: Dict        # Final Markdown output
    errors: List[str]           # Error log
```

### 1.2 Core Workflow Nodes
The agent processes a user query through a sequence of specialized "nodes":

1.  **Semantic Node (`semantic_node`)**:
    *   **Goal**: Understand *what* the user is asking.
    *   **Logic**: Uses Google Gemini to classify the query into types (Company, Product, Technology, Sector).
    *   **Output**: Determines `primary_entity` and `confidence` score.
    *   **Gate**: If confidence < 0.6, it may flag for review or fallback.

2.  **Entity Resolution Node (`entity_node`)**:
    *   **Goal**: Map the semantic entity to a canonical real-world entity.
    *   **Logic**: 
        *   Determines if the entity is **Public** (has a ticker) or **Private**.
        *   Identifies tickers (e.g., `RELIANCE.NS`, `NVDA`).
        *   Generates specific search terms (e.g., "CRED Kunal Shah fintech" to avoid ambiguity).
    *   **Critical Logic**: Explicitly handles private companies (e.g., "OpenAI", "Stripe") by setting `is_public=False`.

3.  **Routing Node (`routing_node`)**:
    *   **Goal**: Dynamic execution planning.
    *   **Logic**: Currently implements an "aggressive" strategy, enabling all downstream data collectors (`market`, `news`, `web`, `research`, `patents`) if the entity is resolved with high confidence.

4.  **Market Data Node (`market_node`)**:
    *   **Goal**: Fetch quantitative financial data.
    *   **Sources**:
        *   **Primary**: **Polygon.io** (API) for real-time price, market cap, and 5-year history.
        *   **Secondary**: **Alpha Vantage** (API) as a fallback if Polygon fails.
    *   **Private Company Handling**: If the entity is private, it attempts to fetch data for "Related Stocks" (competitors/peers) to provide proxy market sentiment.

### 1.3 Key Technical Features
*   **Robust LLM Wrapper (`run_gemini_json`)**: 
    *   Implements automatic retries (3 attempts).
    *   Enforces JSON output format.
    *   Includes a `gemini_guard` to respect API rate limits (`GEMINI_MIN_INTERVAL_S`).
    *   Cleans up "Markdown code block" formatting often returned by LLMs.
*   **Deep Web Scraper (`DeepWebScraper`)**:
    *   A custom class (conditionally imported) likely using **Selenium** or **BeautifulSoup** to extract content from non-API sources.

### 1.4 Tech Stack
*   **Language**: Python 3.x
*   **AI/LLM**: Google Gemini Pro (`gemini-2.0-flash-lite` or similar).
*   **Data Providers**: Polygon.io, Alpha Vantage, Serper (Google Search API), NewsAPI.
*   **Libraries**: `yfinance`, `pandas`, `numpy`, `feedparser`, `requests`.

---

## 2. New Market Analysis Agent
**Directory:** `agent_transfer_new_market_analysis` (referenced as `Market Analysis Agent`)  
**Primary Language:** Python  
**Entry Point:** `src/agent.py`

### 2.1 Architecture: Level-Gated Pipeline
Unlike the Financial Agent's state graph, this agent is structured as a **Linear, Level-Gated Pipeline**. It executes analysis in strict stages ("Levels"), where the output of Level `N` becomes the context for Level `N+1`.

#### The Levels (0-6)
*   **Level 0: Scope Lock**: Freezes the definition of the technology/product to prevent drift.
*   **Level 1: Requirements & TRL**: Analyzes Technical Readiness Level (TRL) and specs.
*   **Level 2: Use-Cases**: Identifies military/civil applications.
*   **Level 3: Market Ecosystem**: Supply chain and competitor mapping.
*   **Level 4: IP & Regulatory**: Patents and export control laws.
*   **Level 5: Risk Register**: SWOT analysis and failure modes.
*   **Level 6: Consolidated Roadmap**: The final strategic output.

### 2.2 Key Infrastructure: `_OpenAIKeyPool`
The agent implements a sophisticated key management system for OpenAI to handle high-volume processing without hitting rate limits.

*   **Round-Robin Rotation**: Cycles through a list of API keys provided in `OPENAI_API_KEYS`.
*   **Dead Key Detection**: Automatically marks keys as "dead" if they return `401` (Unauthorized) or `403` (Forbidden).
*   **Smart Rate Limiting**: If a `429` (Too Many Requests) occurs, it parses the `Retry-After` header and suspends that specific key for the required duration, seamlessly switching to the next available key.

### 2.3 Core Logic & Workflow (Sample: Level 0 & 1)
The agent uses a class-based structure (`MarketAnalysisAgent`) with specific execution methods:

*   **`execute_level_0(topic)`**:
    1.  **Search**: Performs a web search for "technology definition".
    2.  **Synthesize**: Uses LLM to generate a strict JSON defining the technology, assumptions, and exclusions.
    3.  **Contextualize**: Stores the result in `self.context['level_0']` for future steps.

*   **`execute_level_1(scope_data)`**:
    1.  **Multi-Source Intelligence**:
        *   **ArXiv**: Fetches academic papers for deep technical backing.
        *   **News**: Checks for latest test launches or developments.
        *   **Web**: General TRL assessment searches.
    2.  **Analysis**: Prompts the LLM to assess TRL (1-9) specifically within the **Indian context** (DRDO, ISRO, etc.), citing evidence from the gathered sources.

### 2.4 Tech Stack
*   **Language**: Python 3.x
*   **AI/LLM**: 
    *   **OpenAI** (GPT-4o/GPT-4o-mini) as primary.
    *   **Google Gemini** as an optional alternative provider.
*   **Search/Data Tools**:
    *   `search_web` (Tavily/SerpAPI).
    *   `search_news` (NewsAPI).
    *   `search_arxiv` (Academic papers).
    *   `search_crossref` (Scientific citations).
*   **Validation**: Pydantic models (`Level0Output`, `Level1Output`, etc.) ensure strict data structure compliance.

### 2.5 API & Environment Variables
The agent relies on a rich set of environment variables for configuration:
*   `OPENAI_API_KEYS`: Comma-separated list of keys for the pool.
*   `GEMINI_API_KEY`: For Gemini fallback.
*   `LLM_PROVIDER`: Switch between `openai` and `gemini`.
*   `GEMINI_MAX_CALLS_PER_RUN`: Safety cap to prevent cost overruns.