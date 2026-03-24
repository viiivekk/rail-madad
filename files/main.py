from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database import engine, Base
from app.routers import auth, complaints, staff, admin
from app.utils.seed import seed_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables and seed default users
    Base.metadata.create_all(bind=engine)
    seed_database()
    yield


app = FastAPI(
    title="Rail Madad AI API",
    description="AI-Powered Railway Complaint Management System",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, tags=["Authentication"])
app.include_router(complaints.router, prefix="/api", tags=["Complaints"])
app.include_router(staff.router, prefix="/api/staff", tags=["Staff"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])


@app.get("/")
def root():
    return {"message": "Rail Madad AI API", "status": "operational", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "healthy"}
