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