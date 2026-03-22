from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import uuid
import os
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import httpx

# Load configuration from environment
load_dotenv()

LLM_PROVIDER = os.getenv("LLM_PROVIDER", "ollama")
LLM_MODEL = os.getenv("LLM_MODEL", "llama3")
LLM_API_KEY = os.getenv("LLM_API_KEY", "")
LLM_BASE_URL = os.getenv("LLM_BASE_URL", "http://healthcare-ollama:11434")

# Advanced Reasoning Config
TAI_MODEL_ID = os.getenv("TAI_MODEL_ID", "healthcare-reasoner-v1")
MAX_TOKENS = int(os.getenv("MAX_TOKENS", "4000"))
TAI_MAX_HISTORY_MESSAGES = int(os.getenv("TAI_MAX_HISTORY_MESSAGES", "4"))

app = FastAPI(title="HealthEase Medical Reasoning Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Query(BaseModel):
    prompt: str
    format: Optional[str] = "text"

class Response(BaseModel):
    result: str
    trace_id: str

@app.get("/healthz")
async def health():
    return {"status": "ok", "engine": "healthcare-reasoning"}

# Global Session History Store
cli_sessions = {} # session_id (IP based for demo) -> List of messages

@app.post("/api/llm/query", response_model=Response)
async def query_llm(q: Query):
    provider = LLM_PROVIDER.lower()
    trace_id = str(uuid.uuid4())
    session_id = "default_cli_session" # Could be expanded to unique users
    
    # Initialize session with a Clinical Assistant System Persona
    if session_id not in cli_sessions:
        cli_sessions[session_id] = [
            {"role": "system", "content": "You are the HealthEase Clinical Assistant, a professional, empathetic AI doctor for a private hospital. Speak like a clinician. Use medical terminology correctly but be clear. Focus on Clinical Decision Support. All inference happens locally for HIPAA compliance."}
        ]
    
    # Add user message to history
    cli_sessions[session_id].append({"role": "user", "content": q.prompt})
    
    # Keep history concise (System + Last 10 messages)
    if len(cli_sessions[session_id]) > 12:
        cli_sessions[session_id] = [cli_sessions[session_id][0]] + cli_sessions[session_id][-10:]

    source = "LM Studio" if provider == "lmstudio" else provider.capitalize()
    
    timeout_s = float(os.getenv("LLM_TIMEOUT_S", "60"))
    try:
        async with httpx.AsyncClient(timeout=timeout_s) as client:
            if provider == "ollama":
                # Ollama Chat API (Supports History)
                url = f"{LLM_BASE_URL.rstrip('/')}/api/chat"
                payload = {
                    "model": LLM_MODEL,
                    "messages": cli_sessions[session_id],
                    "stream": False
                }
                res = await client.post(url, json=payload)
                llm_response = res.json().get("message", {}).get("content", "No response from clinical node.")
            
            elif provider == "lmstudio" or provider == "openai":
                # LM Studio (OpenAI Compatible)
                url = f"{LLM_BASE_URL.rstrip('/')}/chat/completions"
                payload = {
                    "model": LLM_MODEL,
                    "messages": cli_sessions[session_id],
                    "temperature": 0.7
                }
                headers = {"Authorization": f"Bearer {LLM_API_KEY}"} if LLM_API_KEY else {}
                res = await client.post(url, json=payload, headers=headers)
                llm_response = res.json()["choices"][0]["message"]["content"]
            else:
                llm_response = f"Provider '{provider}' not configured for chat history."

            # Append AI response to history
            cli_sessions[session_id].append({"role": "assistant", "content": llm_response})

            formatted_output = f"### 🩺 Clinical Analysis\n{llm_response}"

    except Exception as e:
        import traceback
        error_type = type(e).__name__
        error_msg = str(e) or "No detailed message provided by system."
        formatted_output = (
            f"### ❌ Clinical Service Error\n"
            f"**Engine:** {source} ({LLM_BASE_URL})\n"
            f"**Error Type:** `{error_type}`\n"
            f"**Message:** {error_msg}\n\n"
            f"💡 *Tip: Ensure {source} is running on your host machine and matches the LLM_BASE_URL in your `.env` file.*"
        )

    return Response(result=formatted_output, trace_id=trace_id)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8100)
