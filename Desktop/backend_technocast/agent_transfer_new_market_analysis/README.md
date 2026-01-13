# Market Analysis Agent (Backend)

This folder contains the backend services for the Agentic R&D Market Analysis Platform.

## Setup & Installation

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Environment Configuration**
   - Ensure the `.env` file is present in this directory with valid API keys.
   - Key required: `GEMINI_API_KEY`, `TAVILY_API_KEY`, `NEWSAPI_API_KEY`.

## Running the Server

Start the FastAPI backend server:

```bash
uvicorn src.server:app --reload --port 8002
```

The API will be available at `http://localhost:8002`.

## Running the CLI Agent

You can also run the agent directly from the command line:

```bash
python run_agent.py "Your Topic Here"
```
