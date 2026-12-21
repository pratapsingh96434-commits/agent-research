from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.database import engine, Base
from models import models
from api import auth, research

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Multi-Agent Research & Report Generator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://agent-research-lyart.vercel.app",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_origin_regex=(
        r"https://.*\.vercel\.app|"
        r"http://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+):5173"
    ),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(research.router)


@app.get("/")
def root():
    return {"message": "Multi-Agent Researcher Backend is running!"}


@app.get("/health")
def health_check():
    return {"status": "ok", "agents": ["Planner", "Researcher", "Writer"]}