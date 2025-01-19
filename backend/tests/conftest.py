import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base
from app.models.project import Project
from app.models.task import Task

# Use an in-memory SQLite database for testing
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

@pytest.fixture(scope="function")
def test_db():
    # Create the test database engine
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL,
        connect_args={"check_same_thread": False}
    )
    
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    # Create a new session factory
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()
        # Drop all tables after the test
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def test_project(test_db):
    project = Project(
        name="Test Project",
        description="A test project",
        budget=1000.0,
        owner_id=1
    )
    test_db.add(project)
    test_db.commit()
    test_db.refresh(project)
    return project

@pytest.fixture(scope="function")
def test_tasks(test_db, test_project):
    tasks = []
    for i in range(3):
        task = Task(
            title=f"Test Task {i}",
            description=f"Description for task {i}",
            project_id=test_project.id,
            priority=i+1
        )
        tasks.append(task)
    
    test_db.add_all(tasks)
    test_db.commit()
    
    for task in tasks:
        test_db.refresh(task)
    
    return tasks
