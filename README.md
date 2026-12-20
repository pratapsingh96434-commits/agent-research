# AgentResearch — Autonomous Multi-Agent Research Platform

AgentResearch is a full-stack AI research platform that turns a single topic into a structured, cited Markdown report using a 3-agent pipeline (**Planner → Live Web Researcher → Technical Writer**), real-time **Server-Sent Events (SSE)** progress streaming, JWT authentication, and token-based usage metering.

## Key Features
- **3-Agent Research Pipeline:** Decomposes queries into targeted search sub-queries, gathers live web sources, and synthesizes a cited report.
- **Live Streaming Workspace:** Streams agent stages and status updates in real time via SSE.
- **Token Billing & Auth:** JWT-based accounts with initial token grants, per-run deductions, `402 Payment Required` handling, automatic failure refunds, and live `Navbar` balance syncing.
- **Report Management:** Save generated reports, browse history in the dashboard, and export as `.md`.

## Tech Stack
- **Backend:** FastAPI, Python, SQLAlchemy, SQLite, Uvicorn, SSE
- **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide Icons
- **Deployment:** Render (Backend API), Vercel (Frontend Web App)

## Project Structure
```text
multi-agent_researcher/
├── backend/
│   ├── app/
│   │   ├── agents/       # planner.py, researcher.py, writer.py
│   │   ├── api/          # auth.py, billing.py, research.py
│   │   ├── core/         # config.py, database.py, security.py
│   │   ├── models/       # models.py
│   │   └── main.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # Navbar.jsx
│   │   ├── pages/        # Landing.jsx, Auth.jsx, Workspace.jsx, Dashboard.jsx, Profile.jsx
│   │   └── App.jsx
│   └── package.json
└── .gitignore
## How It Works
1. **Authenticate:** Users sign up/log in and receive a JWT session token along with an initial research token balance.
2. **Submit a Topic:** The Workspace opens a live Server-Sent Events (SSE) stream to `/api/research` after verifying and deducting the required tokens.
3. **Run the 3-Agent Pipeline:**
   - **Planner** breaks the topic into focused search queries.
   - **Researcher** fetches and filters live web sources.
   - **Writer** compiles the findings into a structured, cited Markdown report.
4. **Stream & Sync:** Progress updates stream in real time to the UI, and the Navbar token balance updates automatically (with refunds if a run fails).
5. **Save & Export:** Completed reports are stored in SQLite, accessible in Saved Reports, and downloadable as `.md` files.
