from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from debate.debate_manager import run_debate
from debate.stats_tracker import get_stats

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class DebateRequest(BaseModel):
    topic: str
    rounds: int = 4

@app.post("/start-debate")
def start_debate(req: DebateRequest):
    return run_debate(req.topic, req.rounds)

@app.get("/stats")
def stats():
    return get_stats()
