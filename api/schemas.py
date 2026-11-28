from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


BackupType = Literal[
    "Full",
    "Incremental",
    "Differential"
]

BackupStatus = Literal[
    "Success",
    "Failed",
    "Warning",
    "Running",
    "Pending"
]


class BackupJobBase(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    client: str = Field(min_length=1, max_length=100)
    server: str = Field(min_length=1, max_length=100)
    backup_type: BackupType


class BackupJobCreate(BackupJobBase):
    pass


class BackupJobUpdate(BackupJobBase):
    status: BackupStatus


class BackupJobResponse(BackupJobBase):
    id: int
    status: BackupStatus
    created_at: datetime
    last_execution: datetime | None = None

    model_config = ConfigDict(from_attributes=True)