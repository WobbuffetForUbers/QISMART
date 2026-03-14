# Stateless Clinical A3 Generator: Project Documentation

## Core Mandate
This application is designed for **deployment in strict clinical network environments** where WebSockets, real-time listeners (Firebase), and non-standard ports are prohibited. It relies exclusively on standard **HTTPS GET/POST** requests.

## Architecture
- **Frontend:** Next.js (App Router), React, Tailwind CSS. Configured as a PWA for offline capability.
- **Backend:** Python FastAPI.
- **AI Engine:** Gemini 3.1 Flash Lite (`gemini-3.1-flash-lite-preview`).
- **Knowledge Base:** `qi_knowledge_base.md` defines the clinical QI framework.

## Key Features (v3.3+)
- **Interactive A3 Dashboard:** High-contrast, dense clinical UI mirroring professional A3 templates.
- **Multi-Analysis Platform:** Toggle between various root cause analysis methods:
    - **Ishikawa (Fishbone):** Visual categorization of Staff, Equipment, Environment, and Protocol.
    - **5 Whys & 2 How/How Much:** Deep-dive logic for root cause and implementation scale.
    - **FMEA (Failure Mode & Effects Analysis):** Structured risk assessment with automated RPN calculation.
    - **Pareto & FTA:** Statistical and tree-based failure logic (v3.4 improvements pending).
- **Rapid Iteration Workspace:**
    - **Live Editing:** Direct manipulation of all dashboard fields.
    - **AI Refinement:** Send manual edits back to the LLM to refine logic against original clinical notes.
    - **Print-Ready:** Tailwind `no-print` optimization for professional hardcopy/PDF generation.

## Technical Standards
- **Statelessness:** No database or session storage. State is managed in the React client and passed to the backend for AI refinement.
- **Clinical Aesthetic:** High-contrast, professional, and dense information layout.
- **JSON Schema Enforcement:** Backend Pydantic models ensure strict data mapping from AI responses.
