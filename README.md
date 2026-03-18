# ⚕️ HealthEase AI: Clinic Intelligence & Patient Experience Copilot

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)
[![Local AI](https://img.shields.io/badge/Local--AI-Ollama-emerald.svg)](https://ollama.com/)

## 📝 Introduction Summary
**HealthEase AI** is a professional-grade, privacy-centric workspace designed for modern medical clinics. Built as a local-first application, it empowers healthcare providers with state-of-the-art AI capabilities while ensuring that sensitive patient data (PHI) never leaves the clinic's local infrastructure. By integrating **LangGraph** agents with local **LLMs** (Llama 3/Mistral), HealthEase AI automates clinical documentation and enhances patient empathetic engagement.

---

## 💼 Business Pain Points & Impact
| Pain Point | HealthEase Solution | Business Impact |
| :--- | :--- | :--- |
| **Provider Burnout** | Automated Clinical Summarization | Reduces documentation time by 40%. |
| **Patient Retention** | Empathetic Patient-Facing Chat | Enhances patient satisfaction & trust. |
| **Revenue Leakage** | Precision ICD-10/CPT Code Suggestion | Increases claim accuracy and speed. |
| **Limited Insights** | Aggregate Societal Health Trends | Data-driven community health strategies. |

---

## 🛠️ Tech Stack
*   **Frontend**: Professional Glassmorphism UI (Vanilla JS & CSS).
*   **API Security**: Node.js Security Layer with JWT Authentication.
*   **AI Engine**: Python (FastAPI) + LangChain + LangGraph.
*   **Local Inference**: Ollama (Privacy-First execution).
*   **Database**: MongoDB (Stateless clinical session storage).
*   **Observability**: Prometheus & Grafana for real-time latency tracking.

---

## 📋 Pre-requisites
- **Docker & Docker Compose**: Required for container orchestration.
- **Colima** (macOS): Recommend at least 8GB RAM allocated.
- **Ollama**: (Optional for native) but the stack uses a containerized version.

---

## 🚀 Quick Start (Deployment)
To bring the full healthcare stack online, execute the following from the project root:

```bash
# 1. Start the stack
docker-compose up --build -d

# 2. Access the Workbench
# Navigate to: http://localhost:4302
```

### 👤 Demo Credentials
- **Role**: Medical Professional (Doctor/Admin)
- **Email**: `doctor@health.demo`
- **Password**: `doctor-pass`

---

## 🔧 Troubleshooting
| Issue | Potential Cause | Fix |
| :--- | :--- | :--- |
| `ERR_MODULE_NOT_FOUND` | Missing dependency in container | Run `docker-compose build --no-cache` |
| Port 4302 busy | Port clash with another app | Change `UI_PORT` in `.env` |
| LLM health dot "Red" | Ollama still pulling model | Check logs: `docker logs healthcare-ollama` |

---

## ⚖️ MIT License
Copyright (c) 2026 HealthEase AI.
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files... (See LICENSE for full text).

---

## 🏁 Conclusion
**HealthEase AI** bridge the gap between advanced artificial intelligence and stringent healthcare privacy requirements. By automating the mundane, we allow doctors to focus on what matters most: **the patient**. Welcome to the next generation of clinical efficiency.
