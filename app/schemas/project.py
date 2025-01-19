from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    budget: Optional[float] = 0.0

class ProjectCreate(ProjectBase):
    pass

class Project(ProjectBase):
    id: int
    progress: float
    owner_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
