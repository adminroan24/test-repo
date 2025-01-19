import pytest
from app.models.project import Project
from app.models.task import Task

def test_project_deletion(test_db, test_project, test_tasks):
    """Test that deleting a project properly cascades to its tasks."""
    # Store IDs for verification
    project_id = test_project.id
    task_ids = [task.id for task in test_tasks]
    
    # Delete the project
    test_db.delete(test_project)
    test_db.commit()
    
    # Verify tasks are deleted
    remaining_tasks = test_db.query(Task).filter(Task.project_id == project_id).all()
    assert not remaining_tasks, "Found orphaned tasks after project deletion!"
    
    # Verify project is deleted
    deleted_project = test_db.query(Project).filter(Project.id == project_id).first()
    assert not deleted_project, "Project still exists after deletion!"
