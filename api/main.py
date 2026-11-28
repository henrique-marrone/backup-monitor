import os
import httpx

from datetime import datetime
from typing import Literal
from pydantic import BaseModel
from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import BackupJob
from schemas import (
    BackupJobCreate,
    BackupJobUpdate,
    BackupJobResponse
)

WORKER_URL = os.getenv(
    "WORKER_URL",
    "http://localhost:8001"
)


class MonitorRequest(BaseModel):
    mode: Literal[
        "sequential",
        "concurrent"
    ] = "concurrent"

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="BackupMonitor API",
    description="Distributed Backup Monitoring System",
    version="1.0.0",
    lifespan=lifespan
)


# Comunicação com o frontend React
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def root():
    return {
        "application": "BackupMonitor",
        "version": "1.0.0",
        "status": "Online"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "backup-monitor-api"
    }


# GET - Consultar todos os backups
@app.get(
    "/backups",
    response_model=list[BackupJobResponse]
)
def get_backups(db: Session = Depends(get_db)):
    return db.query(BackupJob).all()


# GET - Consultar um backup pelo ID
@app.get(
    "/backups/{backup_id}",
    response_model=BackupJobResponse
)
def get_backup(
    backup_id: int,
    db: Session = Depends(get_db)
):
    backup = db.get(BackupJob, backup_id)

    if backup is None:
        raise HTTPException(
            status_code=404,
            detail="Backup job not found"
        )

    return backup


# POST - Cadastrar backup
@app.post(
    "/backups",
    response_model=BackupJobResponse,
    status_code=201
)
def create_backup(
    backup: BackupJobCreate,
    db: Session = Depends(get_db)
):
    new_backup = BackupJob(
        **backup.model_dump()
    )

    db.add(new_backup)
    db.commit()
    db.refresh(new_backup)

    return new_backup


# PUT - Atualizar backup
@app.put(
    "/backups/{backup_id}",
    response_model=BackupJobResponse
)
def update_backup(
    backup_id: int,
    updated_backup: BackupJobUpdate,
    db: Session = Depends(get_db)
):
    backup = db.get(BackupJob, backup_id)

    if backup is None:
        raise HTTPException(
            status_code=404,
            detail="Backup job not found"
        )

    for key, value in updated_backup.model_dump().items():
        setattr(backup, key, value)

    db.commit()
    db.refresh(backup)

    return backup


# DELETE - Excluir backup
@app.delete(
    "/backups/{backup_id}",
    status_code=204
)
def delete_backup(
    backup_id: int,
    db: Session = Depends(get_db)
):
    backup = db.get(BackupJob, backup_id)

    if backup is None:
        raise HTTPException(
            status_code=404,
            detail="Backup job not found"
        )

    db.delete(backup)
    db.commit()

    return Response(status_code=204)

@app.post("/monitor")
def monitor_backups(
    request: MonitorRequest,
    db: Session = Depends(get_db)
):
    backups = db.query(BackupJob).all()

    if not backups:
        raise HTTPException(
            status_code=400,
            detail="No backup jobs registered"
        )

    payload = {
        "backups": [
            {
                "id": backup.id,
                "name": backup.name
            }
            for backup in backups
        ],
        "mode": request.mode
    }

    try:
        response = httpx.post(
            f"{WORKER_URL}/process",
            json=payload,
            timeout=120.0
        )

        response.raise_for_status()

        data = response.json()

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="Worker processing timeout"
        )

    except httpx.HTTPError:
        raise HTTPException(
            status_code=503,
            detail="Worker service unavailable"
        )

    for result in data["results"]:

        backup = db.get(
            BackupJob,
            result["id"]
        )

        if backup:
            backup.status = result["status"]

            backup.last_execution = datetime.fromisoformat(
                result["last_execution"]
            )

    db.commit()

    return data

@app.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):

    backups = db.query(BackupJob).all()

    total = len(backups)

    success = sum(
        1 for backup in backups
        if backup.status == "Success"
    )

    failed = sum(
        1 for backup in backups
        if backup.status == "Failed"
    )

    warning = sum(
        1 for backup in backups
        if backup.status == "Warning"
    )

    running = sum(
        1 for backup in backups
        if backup.status == "Running"
    )

    pending = sum(
        1 for backup in backups
        if backup.status == "Pending"
    )

    success_rate = round(
        (success / total) * 100, 2
    ) if total > 0 else 0

    return {
        "total": total,
        "success": success,
        "failed": failed,
        "warning": warning,
        "running": running,
        "pending": pending,
        "success_rate": success_rate
    }

@app.post("/seed")
def seed_backups(db: Session = Depends(get_db)):

    examples = [
        {
            "name": "Backup Oracle Database",
            "client": "Alpha Corporation",
            "server": "SRV-ORA01",
            "backup_type": "Full"
        },
        {
            "name": "Backup File Server",
            "client": "Tech Solutions",
            "server": "SRV-FILE01",
            "backup_type": "Incremental"
        },
        {
            "name": "Backup VMware",
            "client": "Global Systems",
            "server": "ESXI-01",
            "backup_type": "Full"
        },
        {
            "name": "Backup Active Directory",
            "client": "Digital Group",
            "server": "SRV-AD01",
            "backup_type": "Differential"
        },
        {
            "name": "Backup SQL Server",
            "client": "Cloud Services",
            "server": "SRV-SQL01",
            "backup_type": "Incremental"
        }
    ]

    created = 0

    for example in examples:

        existing = db.query(BackupJob).filter(
            BackupJob.name == example["name"]
        ).first()

        if not existing:
            db.add(BackupJob(**example))
            created += 1

    db.commit()

    return {
        "message": "Demo data initialized",
        "created": created
    }