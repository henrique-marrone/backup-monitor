from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, DateTime

from database import Base


class BackupJob(Base):
    __tablename__ = "backup_jobs"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    client = Column(String(100), nullable=False)

    server = Column(String(100), nullable=False)

    backup_type = Column(String(30), nullable=False)

    status = Column(String(20), default="Pending")

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    last_execution = Column(
        DateTime(timezone=True),
        nullable=True
    )