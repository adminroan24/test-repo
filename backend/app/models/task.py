from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Float, Enum
from sqlalchemy.orm import relationship
import enum
from .base import Base, TimeStampMixin

class TaskStatus(str, enum.Enum):
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    DONE = "done"

class Task(Base, TimeStampMixin):
    __tablename__ = 'tasks'

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String)
    status = Column(String, default=TaskStatus.TODO)
    priority = Column(Integer, default=1)
    estimated_hours = Column(Float, default=0.0)
    progress = Column(Float, default=0.0)
    time_spent = Column(Integer, default=0)  # Time spent in seconds
    
    project_id = Column(Integer, ForeignKey('projects.id'))
    assignee_id = Column(Integer, index=True)
    
    project = relationship("Project", back_populates="tasks")
    subtasks = relationship("Task", cascade="all, delete-orphan")
    parent_id = Column(Integer, ForeignKey('tasks.id'), nullable=True)
