from sqlalchemy.orm import Session
from ..models.task import Task, TaskStatus
from ..schemas.task import TaskCreate
from typing import List, Optional, Union

class TaskService:
    @staticmethod
    def create_task(db: Session, task: TaskCreate, assignee_id: Optional[int] = None) -> Task:
        db_task = Task(**task.model_dump(), assignee_id=assignee_id)
        db.add(db_task)
        db.commit()
        db.refresh(db_task)
        return db_task

    @staticmethod
    def get_tasks(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        status: Optional[TaskStatus] = None,
        priority: Optional[int] = None
    ) -> List[Task]:
        query = db.query(Task)
        
        if status:
            query = query.filter(Task.status == status)
        if priority is not None:
            query = query.filter(Task.priority == priority)
            
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def get_project_tasks(db: Session, project_id: int) -> List[Task]:
        return db.query(Task).filter(Task.project_id == project_id).all()

    @staticmethod
    def get_task(db: Session, task_id: int) -> Optional[Task]:
        return db.query(Task).filter(Task.id == task_id).first()

    @staticmethod
    def update_task(db: Session, task_id: int, task_data: TaskCreate) -> Optional[Task]:
        db_task = TaskService.get_task(db, task_id)
        if db_task:
            for key, value in task_data.model_dump().items():
                setattr(db_task, key, value)
            db.commit()
            db.refresh(db_task)
        return db_task

    @staticmethod
    def delete_task(db: Session, task_id: int) -> bool:
        db_task = TaskService.get_task(db, task_id)
        if db_task:
            db.delete(db_task)
            db.commit()
            return True
        return False
