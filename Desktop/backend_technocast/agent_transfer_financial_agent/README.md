# Agent Transfer Backend

This is the dedicated backend module for the Paisa Agent, facilitating integration with other agents.

## Directory Structure
- `src/controllers`: Business logic handling
- `src/routes`: API endpoint definitions
- `src/services`: Core services, including the Python intelligence engine
- `src/models`: Data models
- `src/config`: Configuration and environment management

## Prerequisites
- Node.js (v14+)
- Python 3.8+
- Dependencies listed in `package.json` and `src/services/python_engine/requirements.txt`

## Setup Instructions

1. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

2. **Install Python dependencies:**
   Ensure you have Python installed and in your PATH.
   ```bash
   pip install -r src/services/python_engine/requirements.txt
   ```

3. **Environment Configuration:**
   The `.env` file should be located in the root of `agent_transfer` (it was moved during setup). Ensure it contains necessary keys like `GEMINI_API_KEY`.

## Running the Application

Start the server:
```bash
npm start
```
The server runs on port 3000 by default (or as specified in `.env`).

## API Documentation

Swagger UI is available at:
`http://localhost:3000/api-docs`

### Endpoints
- `POST /analyze`: Analyzes an investment query.
  - Body: `{ "query": "string", "geography": "string", "time_horizon": "string" }`
- `GET /health`: Health check.

## Testing

Run unit tests (Jest):
```bash
npm test
```
