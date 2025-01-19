from sqlalchemy import Column, Integer, String, Float, ForeignKey, Date
from sqlalchemy.orm import relationship
from .base import Base, TimeStampMixin
from datetime import date

class Project(Base, TimeStampMixin):
    __tablename__ = 'projects'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(String)
    budget = Column(Float, default=0.0)
    progress = Column(Float, default=0.0)
    owner_id = Column(Integer, index=True)
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    
    tasks = relationship("Task", back_populates="project", cascade="all, delete-orphan")
