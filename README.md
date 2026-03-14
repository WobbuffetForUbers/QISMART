# QISMART: Stateless Clinical A3 Generator

QISMART is a high-performance, stateless web application designed to generate professional Quality Improvement (QI) A3 reports in strict clinical environments. It leverages the **Gemini 3.1 Flash Lite** AI engine to transform clinical notes into structured root cause analyses and implementation plans.

## 🩺 Core Mandate: Clinical Network Resilience
Designed specifically for **deployment in strict clinical network environments** where WebSockets, real-time listeners (Firebase), and non-standard ports are prohibited.
- **Protocol:** Relies exclusively on standard **HTTPS GET/POST** requests.
- **Architecture:** 100% Stateless. No database or session storage.
- **Offline Ready:** Configured as a Progressive Web App (PWA) for reliability in low-connectivity areas.

## ✨ Key Features
- **Interactive A3 Dashboard:** High-contrast, dense clinical UI mirroring professional lean management templates.
- **Multi-Analysis Platform:** Toggle between specialized RCA methods:
  - **Ishikawa (Fishbone):** Visual mapping of Staff, Equipment, Environment, and Protocol.
  - **5 Whys & 2 How/How Much:** Deep-dive logic for root cause and implementation scale.
  - **FMEA (Failure Mode & Effects Analysis):** Structured risk assessment with automated Risk Priority Number (RPN) calculation.
  - **Pareto & FTA:** Statistical and tree-based failure logic.
- **Rapid Iteration Workspace:**
  - **Live Editing:** Direct manipulation of all dashboard fields.
  - **AI Refinement:** Re-submit manual edits to the LLM to refine logic against original clinical context.
- **Print-Ready:** Tailwind `no-print` optimization for professional hardcopy and PDF generation.

## 🏗️ Architecture & Tech Stack

### Frontend
- **Framework:** Next.js (App Router), React 19, TypeScript.
- **Styling:** Tailwind CSS 4.0.
- **PWA:** `next-pwa` for offline capability.
- **State Management:** Client-side React state passed via JSON schemas.

### Backend
- **Framework:** FastAPI (Python 3.10+).
- **AI Engine:** Google Generative AI (Gemini 3.1 Flash Lite).
- **Validation:** Pydantic models for strict JSON schema enforcement.
- **Knowledge Base:** `qi_knowledge_base.md` defines the integrated clinical QI framework.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.10+
- Google Gemini API Key

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-repo/qismart.git
   cd qismart
   ```

2. **Backend Setup:**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```
   Create a `.env` file in the `backend/` directory:
   ```env
   GOOGLE_API_KEY=your_gemini_api_key_here
   ```

3. **Frontend Setup:**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start the Backend:**
   ```bash
   cd backend
   uvicorn main:app --reload
   ```

2. **Start the Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure
```text
QISMART/
├── backend/
│   ├── main.py              # FastAPI Entry point
│   ├── app/
│   │   ├── models.py        # Pydantic JSON schemas
│   │   └── services/
│   │       └── llm_service.py # Gemini AI integration
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router
│   │   └── components/      # A3 Dashboard, Fishbone, Pareto components
│   ├── package.json
│   └── next.config.ts
├── qi_knowledge_base.md     # Clinical QI Framework & Logic
└── gemini.md                # Project technical mandates
```

## 📄 License
This project is developed for clinical quality improvement research. See [LICENSE](LICENSE) for details.
