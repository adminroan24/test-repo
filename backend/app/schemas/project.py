from pydantic import BaseModel, validator
from typing import Optional, List
from datetime import datetime, date
from typing_extensions import Annotated

class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    budget: Optional[float] = 0.0
    start_date: Optional[date] = None
    end_date: Optional[date] = None

    @validator('end_date')
    def validate_end_date(cls, v, values):
        if v and values.get('start_date') and v < values['start_date']:
            raise ValueError('end_date must be after start_date')
        return v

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
