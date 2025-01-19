from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship
from .base import Base, TimeStampMixin

class Project(Base, TimeStampMixin):
    __tablename__ = 'projects'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(String)
    budget = Column(Float, default=0.0)
    progress = Column(Float, default=0.0)
    owner_id = Column(Integer, index=True)
    
    tasks = relationship("Task", back_populates="project", cascade="all, delete-orphan")
