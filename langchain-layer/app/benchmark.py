import asyncio
import json
import os
import httpx
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

LLM_URL = os.getenv("LLM_URL", f"http://llm-hc:{os.getenv('LLM_API_PORT','8100')}/api/llm/query")
DATASET = Path(os.getenv("BENCHMARK_DATASET_PATH", "/data/bench/prompts.jsonl"))
TIMEOUT = int(os.getenv("LLM_TIMEOUT_S", "60"))

async def run_prompt(client, prompt: str):
    try:
        r = await client.post(LLM_URL, json={"prompt": prompt, "format": "text"})
        return {"prompt": prompt, "status": r.status_code, "result": r.json() if r.status_code == 200 else r.text}
    except Exception as e:
        return {"prompt": prompt, "status": 500, "error": str(e)}

async def main():
    if not DATASET.exists():
        print(f"Dataset missing: {DATASET}")
        return
    lines = DATASET.read_text().splitlines()
    prompts = []
    for line in lines:
        if line.strip():
            try:
                prompts.append(json.loads(line)["prompt"])
            except:
                prompts.append(line.strip())
    
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        results = await asyncio.gather(*(run_prompt(client, p) for p in prompts))
    
    out = Path("/data/bench/results.json")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(results, indent=2))
    print(f"Benchmark complete -> {out}")

if __name__ == "__main__":
    asyncio.run(main())
