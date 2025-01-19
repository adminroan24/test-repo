from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..schemas.task import Task, TaskCreate
from ..services.task_service import TaskService
from ..models.task import TaskStatus

router = APIRouter()

@router.post("/tasks/", response_model=Task)
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    return TaskService.create_task(db, task)

@router.get("/tasks/", response_model=List[Task])
def read_tasks(
    skip: int = 0, 
    limit: int = 100, 
    status: Optional[TaskStatus] = Query(None), 
    priority: Optional[int] = Query(None), 
    db: Session = Depends(get_db)
):
    tasks = TaskService.get_tasks(db, skip=skip, limit=limit, status=status, priority=priority)
    return tasks

@router.get("/projects/{project_id}/tasks/", response_model=List[Task])
def read_project_tasks(project_id: int, db: Session = Depends(get_db)):
    tasks = TaskService.get_project_tasks(db, project_id)
    return tasks

@router.get("/tasks/{task_id}", response_model=Task)
def read_task(task_id: int, db: Session = Depends(get_db)):
    task = TaskService.get_task(db, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@router.put("/tasks/{task_id}", response_model=Task)
def update_task(task_id: int, task: TaskCreate, db: Session = Depends(get_db)):
    updated_task = TaskService.update_task(db, task_id, task)
    if updated_task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return updated_task

@router.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    success = TaskService.delete_task(db, task_id)
    if not success:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}

@router.get("/tasks/{task_id}/time")
def get_task_time(task_id: int, db: Session = Depends(get_db)):
    task = TaskService.get_task(db, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"seconds": task.time_spent}

@router.put("/tasks/{task_id}/time")
def update_task_time(task_id: int, time_data: dict, db: Session = Depends(get_db)):
    task = TaskService.get_task(db, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task.time_spent = time_data.get("seconds", 0)
    db.commit()
    return {"seconds": task.time_spent}
