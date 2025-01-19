from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routes import projects, tasks
from .database import init_db

app = FastAPI(title="Task Manager Pro API")

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Include routers
app.include_router(projects.router, tags=["projects"])
app.include_router(tasks.router, tags=["tasks"])

# Initialize database
@app.on_event("startup")
async def startup_event():
    init_db()

@app.get("/healthz")
async def healthz():
    return {"status": "ok", "version": "1.0.0"}
