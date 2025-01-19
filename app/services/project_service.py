from sqlalchemy.orm import Session
from ..models.project import Project
from ..schemas.project import ProjectCreate
from typing import List, Optional

class ProjectService:
    @staticmethod
    def create_project(db: Session, project: ProjectCreate, owner_id: int) -> Project:
        db_project = Project(**project.model_dump(), owner_id=owner_id)
        db.add(db_project)
        db.commit()
        db.refresh(db_project)
        return db_project

    @staticmethod
    def get_projects(db: Session, skip: int = 0, limit: int = 100) -> List[Project]:
        return db.query(Project).offset(skip).limit(limit).all()

    @staticmethod
    def get_project(db: Session, project_id: int) -> Optional[Project]:
        return db.query(Project).filter(Project.id == project_id).first()

    @staticmethod
    def update_project(db: Session, project_id: int, project_data: ProjectCreate) -> Optional[Project]:
        db_project = ProjectService.get_project(db, project_id)
        if db_project:
            for key, value in project_data.model_dump().items():
                setattr(db_project, key, value)
            db.commit()
            db.refresh(db_project)
        return db_project

    @staticmethod
    def delete_project(db: Session, project_id: int) -> bool:
        db_project = ProjectService.get_project(db, project_id)
        if db_project:
            db.delete(db_project)
            db.commit()
            return True
        return False
