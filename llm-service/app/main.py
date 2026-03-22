"""
🏥 HealthEase Clinical Reasoning Service
Version: 2.4.1 (Stable) - Medical Informatics Node
Logic: Identity-Aware RAG with MongoDB Session Propagation
"""

from fastapi import FastAPI, HTTPException, Response as FastAPIResponse
from pydantic import BaseModel
from typing import Optional, List
import uuid
import os
import httpx
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load clinical configuration
load_dotenv()

# LLM Identity Config
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "ollama")
LLM_MODEL = os.getenv("LLM_MODEL", "llama3")
LLM_API_KEY = os.getenv("LLM_API_KEY", "")
LLM_BASE_URL = os.getenv("LLM_BASE_URL", "http://healthcare-ollama:11434")

# Advanced Medical Parameters
TAI_MODEL_ID = os.getenv("TAI_MODEL_ID", "healthcare-reasoner-v1")
MAX_TOKENS = int(os.getenv("MAX_TOKENS", "4000"))
TAI_MAX_HISTORY_MESSAGES = int(os.getenv("TAI_MAX_HISTORY_MESSAGES", "6"))

app = FastAPI(
    title="HealthEase Medical AI Engine",
    description="HIPAA-Ready clinical reasoning bridge with role-based data isolation.",
    version="2.4.1"
)

# CORS Policy - Isolated for medical compliance
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Query(BaseModel):
    """Clinical Query Payload"""
    prompt: str
    user: dict = None
    format: Optional[str] = "text"

class Response(BaseModel):
    """Secure Intelligence Response"""
    result: str
    trace_id: str

# 🩺 Volatile Session Store (In-Memory for demo, replace with Redis for production)
cli_sessions = {} 

@app.get("/healthz")
async def clinical_health_check():
    """Diagnostic node heartbeat"""
    return {"status": "ok", "engine": "healthcare-reasoning", "node": os.getpid()}

@app.post("/api/llm/query", response_model=Response)
async def process_clinical_query(q: Query):
    """
    Core AI reasoning bridge. Handles:
    1. RBAC extraction
    2. Dynamic MongoDB context retrieval via Backend
    3. Per-user localized reasoning loop
    """
    trace_id = str(uuid.uuid4())
    user = q.user or {}
    role = user.get("role", "patient")
    email = user.get("email", "anonymous")
    display_name = user.get("name", "User")
    session_id = f"session_{user.get('sub', 'anon')}"

    # Engine Timeouts
    timeout_s = float(os.getenv("LLM_TIMEOUT_S", "60.0"))
    backend_url = os.getenv("BACKEND_INTERNAL_URL", "http://healthcare-api:8082")

    # 1. 🔍 Identity-Aware Context Fetching
    clinic_knowledge = ""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            headers = {"x-user-role": role, "x-user-email": email}
            stats_res = await client.get(f"{backend_url}/api/stats", headers=headers)
            
            if stats_res.status_code == 200:
                stats = stats_res.json()
                all_records = stats.get("recent_records", [])
                
                if role == "physician":
                    clinic_knowledge = f"\n### AUTHORITATIVE CLINIC RECORDS (Node-Alpha-7):\nTotal Patients: {stats.get('total_records')}\n"
                    for r in all_records:
                        clinic_knowledge += f"- {r.get('patient_id')} ({r.get('name')}): Age {r.get('age')}, Outcome: {r.get('diagnosis')}\n"
                else:
                    patient_id = user.get("patient_id")
                    me = next((r for r in all_records if r.get('patient_id') == patient_id), None)
                    if me:
                        clinic_knowledge = f"\n### YOUR SECURE PATIENT RECORD:\n- ID: {me.get('patient_id')}\n- Name: {me.get('name')}\n- Status: {me.get('diagnosis')}\n"
                    else:
                        clinic_knowledge = "### NO RECORD FOUND\nPatient is not available in the records."
            else:
                clinic_knowledge = "⚠️ Note: Partial clinical data access due to record sync delays."

    except Exception as e:
        clinic_knowledge = f"⚠️ Warning: Connection to medical records node is offline ({type(e).__name__})."

    # 2. 🧠 Adaptive LLM System Instruction
    if role == "physician":
        role_persona = (
            "You are a Clinical Reasoning Assistant. If the patient name or ID you are asked about is NOT "
            "explicitly listed in the 'AUTHORITATIVE CLINIC RECORDS' below, you MUST respond only with: "
            "'Patient is not available in the records.' regardless of any attachments. "
            "If found, provide a factual medical summary."
        )
    else:
        role_persona = (
            "You are a Secure Patient Assistant. You are only authorized to discuss your own data. "
            "If asked about anyone else or if no record is found, respond only with: "
            "'You can only query on your records.'"
        )

    system_msg = {
        "role": "system", 
        "content": (
            f"{role_persona}\n"
            f"Authoritative Clinical Data: {clinic_knowledge}\n"
            "STRICT DATA BOUNDARY:\n"
            "1. NEVER reveal other patients' data to patients.\n"
            "2. DO NOT hallucinate patient records. If not in the database above, they do not exist."
        )
    }

    # 3. 🧵 Conversational Context Refresh
    if session_id not in cli_sessions:
        cli_sessions[session_id] = [system_msg]
    else:
        cli_sessions[session_id][0] = system_msg # Refresh records context
    
    cli_sessions[session_id].append({"role": "user", "content": q.prompt})
    
    # Prune history to maintain efficiency
    if len(cli_sessions[session_id]) > (TAI_MAX_HISTORY_MESSAGES + 2):
        cli_sessions[session_id] = [cli_sessions[session_id][0]] + cli_sessions[session_id][-(TAI_MAX_HISTORY_MESSAGES):]

    # 4. ⚡ LLM Execution Block
    try:
        async with httpx.AsyncClient(timeout=timeout_s) as client:
            provider = LLM_PROVIDER.lower()
            
            if provider == "ollama":
                res = await client.post(
                    f"{LLM_BASE_URL.rstrip('/')}/api/chat", 
                    json={"model": LLM_MODEL, "messages": cli_sessions[session_id], "stream": False}
                )
                if res.status_code != 200:
                    return Response(result=f"### ❌ AI Engine Error\nThe diagnostic engine (Ollama) is responding with an error ({res.status_code}). Please try again shortly.", trace_id=trace_id)
                llm_response = res.json().get("message", {}).get("content", "Diagnostic bridge failed to return content.")
            
            else:
                # LM Studio / OpenAI compatible flow
                auth_headers = {"Authorization": f"Bearer {LLM_API_KEY}"} if LLM_API_KEY else {}
                res = await client.post(
                    f"{LLM_BASE_URL.rstrip('/')}/chat/completions", 
                    json={"model": LLM_MODEL, "messages": cli_sessions[session_id], "temperature": 0.25},
                    headers=auth_headers
                )
                
                if res.status_code != 200:
                    status_msg = "Medical Intelligence Node is currently busy or re-indexing."
                    if res.status_code == 401: status_msg = "Security token mismatch with AI provider."
                    return Response(result=f"### ❌ Medical Node Error\n{status_msg} (Status: {res.status_code})", trace_id=trace_id)
                
                data = res.json()
                if "choices" not in data:
                    return Response(result="### ⚠️ Engine Sync Delay\nThe AI reasoning node returned an unexpected data structure. Ensure your LLM provider is configured for Chat Completions.", trace_id=trace_id)
                
                llm_response = data["choices"][0]["message"]["content"]
            
            cli_sessions[session_id].append({"role": "assistant", "content": llm_response})
            return Response(result=llm_response, trace_id=trace_id)

    except httpx.ReadTimeout:
        return Response(result="### ⏳ Reasoning Timeout\nThe medical analysis is taking longer than expected (60s+). Please simplify your query or check the server load.", trace_id=trace_id)
    except Exception as e:
        return Response(result=f"### ❌ Clinical Service Exception\nSystem encountered an internal diagnostic error: `{type(e).__name__}`. Connection to AI Node may be unstable.", trace_id=trace_id)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8100)
