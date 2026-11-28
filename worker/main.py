from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel

from monitor import process_backups


app = FastAPI(
    title="BackupMonitor Worker",
    description="Concurrent Backup Processing Service",
    version="1.0.0"
)


class BackupInput(BaseModel):
    id: int
    name: str


class MonitorRequest(BaseModel):
    backups: list[BackupInput]

    mode: Literal[
        "sequential",
        "concurrent"
    ] = "concurrent"


@app.get("/")
def root():
    return {
        "service": "BackupMonitor Worker",
        "status": "Online"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "backup-monitor-worker"
    }


@app.post("/process")
def process(request: MonitorRequest):
    return process_backups(
        request.backups,
        request.mode
    )