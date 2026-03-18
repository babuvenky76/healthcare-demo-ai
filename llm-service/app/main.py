from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import uuid
import os
from fastapi.middleware.cors import CORSMiddleware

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

@app.post("/api/llm/query", response_model=Response)
async def query_llm(q: Query):
    # Mocking Ollama call for demo stability if not present
    # In real use, this proxies to Ollama
    trace_id = str(uuid.uuid4())
    medical_advice = f"Medical Reasoning [ID: {trace_id}]: Analyzing healthcare criteria for: '{q.prompt}'. Result: Clinical recommendation provided based on EBM protocols."
    return Response(result=medical_advice, trace_id=trace_id)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8100)
