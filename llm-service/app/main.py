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
    user: dict = None
    format: Optional[str] = "text"

class Response(BaseModel):
    result: str
    trace_id: str

@app.get("/healthz")
async def health():
    return {"status": "ok", "engine": "healthcare-reasoning"}

# Global Session History Store
cli_sessions = {} # session_id (IP based for demo) -> List of messages

# Helper to load clinical templates
def load_medical_templates():
    template_dir = "/app/data/report_template"
    templates = {}
    if os.path.exists(template_dir):
        for f in os.listdir(template_dir):
            if f.endswith(".txt"):
                try:
                    with open(os.path.join(template_dir, f), "r") as tf:
                        templates[f] = tf.read()
                except:
                    pass
    return templates


@app.post("/api/llm/query", response_model=Response)
async def query_llm(q: Query):
    provider = LLM_PROVIDER.lower()
    trace_id = str(uuid.uuid4())
    
    # RBAC extraction
    user = q.user or {}
    role = user.get("role", "patient")
    patient_id = user.get("patient_id")
    display_name = user.get("name", "User")
    session_id = f"session_{user.get('sub', 'anon')}"

    source = "LM Studio" if provider == "lmstudio" else provider.capitalize()
    timeout_s = float(os.getenv("LLM_TIMEOUT_S", "60"))
    backend_url = os.getenv("BACKEND_INTERNAL_URL", "http://healthcare-api:8082")

    patient_id = user.get("patient_id")
    
    # Fetch and Filter Context
    clinic_knowledge = ""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            headers = {"x-user-role": role, "x-user-email": user.get("email", "")}
            stats_res = await client.get(f"{backend_url}/api/stats", headers=headers)
            if stats_res.status_code == 200:
                stats = stats_res.json()
                all_records = stats.get("recent_records", [])
                if role == "physician":
                    clinic_knowledge = f"\n### CLINIC OVERVIEW (Physician Access):\nTotal Clinic Patients: {stats.get('total_records')}\n"
                    for r in all_records:
                        clinic_knowledge += f"- Patient {r.get('patient_id')}: Age {r.get('age')}, Dx: {r.get('diagnosis')}\n"
                else:
                    me = next((r for r in all_records if r.get('patient_id') == patient_id), None) if patient_id else None
                    if me:
                        clinic_knowledge = f"\n### YOUR MEDICAL RECORD (Patient View):\n- UHID: {me.get('patient_id')}\n- Status: {me.get('diagnosis')}\n"
                    else:
                        clinic_knowledge = "### NO RECORD FOUND\nYou have no individual records at this node."
    except Exception as db_err:
        print(f"DEBUG: DB connect error: {str(db_err)}")
        clinic_knowledge = "\n⚠️ Clinical Database link currently offline."

    system_msg = {
        "role": "system", 
        "content": (
            f"You are the HealthEase Clinical Artificial Intelligence Engine for {display_name} ({role}). "
            f"You have STRICT access to Secure Medical Records from the clinic database: {clinic_knowledge}\n"
            "INSTRUCTION: Use the above clinical records as the authoritative source of truth to answer medical, health, or trend questions. "
            "Never claim you cannot see medical data, as the data provided above is the secure record fetched on your behalf. "
            "PRIVACY: Never discuss other patient IDs or unmasked names with a patient user."
        )
    }

    if session_id not in cli_sessions: cli_sessions[session_id] = [system_msg]
    else: cli_sessions[session_id][0] = system_msg
    
    cli_sessions[session_id].append({"role": "user", "content": q.prompt})
    if len(cli_sessions[session_id]) > 12:
        cli_sessions[session_id] = [cli_sessions[session_id][0]] + cli_sessions[session_id][-10:]

    try:
        async with httpx.AsyncClient(timeout=timeout_s) as client:
            if provider == "ollama":
                res = await client.post(f"{LLM_BASE_URL.rstrip('/')}/api/chat", json={"model": LLM_MODEL, "messages": cli_sessions[session_id], "stream": False})
                if res.status_code != 200:
                    return Response(result=f"### ❌ Ollama Error\nReasoning engine returned status {res.status_code}.", trace_id=trace_id)
                llm_response = res.json().get("message", {}).get("content", "No clinical response generated.")
            else:
                headers = {"Authorization": f"Bearer {LLM_API_KEY}"} if LLM_API_KEY else {}
                res = await client.post(
                    f"{LLM_BASE_URL.rstrip('/')}/chat/completions", 
                    json={"model": LLM_MODEL, "messages": cli_sessions[session_id], "temperature": 0.2},
                    headers=headers
                )
                if res.status_code != 200:
                    er_body = res.text[:200]
                    return Response(result=f"### ❌ Reasoning Node Error\nStatus {res.status_code}: {er_body}", trace_id=trace_id)
                
                data = res.json()
                if "choices" not in data:
                    print(f"DEBUG: LM Studio/OpenAI response missing 'choices'. Data: {data}")
                    return Response(result=f"### ❌ Malformed Engine Response\nExpected 'choices' but received: `{list(data.keys())}`. Check container logs for details.", trace_id=trace_id)
                
                llm_response = data["choices"][0]["message"]["content"]
            
            cli_sessions[session_id].append({"role": "assistant", "content": llm_response})
            return Response(result=f"### 🩺 Clinical Analysis & Intelligence\n{llm_response}", trace_id=trace_id)
    except Exception as e:
        return Response(result=f"### ❌ Clinical Service Exception\nEngine unavailable: `{type(e).__name__}`: {str(e)}", trace_id=trace_id)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8100)
