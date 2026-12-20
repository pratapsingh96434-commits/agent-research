import json
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy import update
from sqlalchemy.orm import Session

from core.database import SessionLocal, get_db
from core.security import get_current_user
from models.models import User, Report
from agents.planner import run_planner
from agents.researcher import run_researcher
from agents.writer import run_writer

router = APIRouter(prefix="/api/research", tags=["Research Agents"])

RESEARCH_TOKEN_COST = 100  # Planner + Researcher + Writer per run


class ResearchRequest(BaseModel):
    topic: str


@router.post("/generate")
def generate_report(
    req: ResearchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    topic = req.topic.strip()
    if not topic:
        raise HTTPException(status_code=400, detail="Topic cannot be empty")

    # 1. Atomic pre-check & deduction BEFORE opening SSE stream
    stmt = (
        update(User)
        .where(User.id == current_user.id, User.token_balance >= RESEARCH_TOKEN_COST)
        .values(token_balance=User.token_balance - RESEARCH_TOKEN_COST)
    )
    res = db.execute(stmt)
    if res.rowcount == 0:
        db.refresh(current_user)
        raise HTTPException(
            status_code=402,
            detail={
                "code": "INSUFFICIENT_TOKENS",
                "required": RESEARCH_TOKEN_COST,
                "balance": current_user.token_balance,
                "message": "Not enough tokens to run research. Please upgrade or buy tokens.",
            },
        )
    db.commit()
    user_id = current_user.id

    def event_stream():
        stream_db = SessionLocal()
        charged = True
        try:
            # Step 1: Planner Agent
            yield f"data: {json.dumps({'step': 'planner', 'status': 'running', 'message': 'Planner Agent is creating search queries...'})}\n\n"
            queries = run_planner(topic)
            yield f"data: {json.dumps({'step': 'planner', 'status': 'done', 'queries': queries})}\n\n"

            # Step 2: Researcher Agent
            yield f"data: {json.dumps({'step': 'researcher', 'status': 'running', 'message': 'Researcher Agent is searching live web sources...'})}\n\n"
            notes, sources = run_researcher(queries)
            yield f"data: {json.dumps({'step': 'researcher', 'status': 'done', 'sources_count': len(sources)})}\n\n"

            # Step 3: Writer Agent
            yield f"data: {json.dumps({'step': 'writer', 'status': 'running', 'message': 'Writer Agent is compiling the final report...'})}\n\n"
            report_content = run_writer(topic, notes)

            # Save to Database
            new_report = Report(
                topic=topic,
                content=report_content,
                sources=json.dumps(sources),
                user_id=user_id,
            )
            stream_db.add(new_report)
            stream_db.commit()
            stream_db.refresh(new_report)
            charged = False

            user_after = stream_db.query(User).filter(User.id == user_id).first()
            remaining_tokens = user_after.token_balance if user_after else 0

            yield f"data: {json.dumps({'step': 'done', 'report_id': new_report.id, 'topic': new_report.topic, 'content': report_content, 'sources': sources, 'tokens_spent': RESEARCH_TOKEN_COST, 'token_balance': remaining_tokens})}\n\n"

        except Exception as exc:
            if charged:
                stream_db.execute(
                    update(User)
                    .where(User.id == user_id)
                    .values(token_balance=User.token_balance + RESEARCH_TOKEN_COST)
                )
                stream_db.commit()
            yield f"data: {json.dumps({'step': 'error', 'message': str(exc), 'refunded': charged})}\n\n"
        finally:
            stream_db.close()

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@router.get("/history")
def get_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    reports = db.query(Report).filter(Report.user_id == current_user.id).order_by(Report.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "topic": r.topic,
            "content": r.content,
            "sources": json.loads(r.sources),
            "created_at": r.created_at.isoformat(),
        }
        for r in reports
    ]


@router.delete("/{report_id}")
def delete_report(report_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    report = db.query(Report).filter(Report.id == report_id, Report.user_id == current_user.id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    db.delete(report)
    db.commit()
    return {"message": "Report deleted"}