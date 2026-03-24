from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ─── Auth ────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


# ─── Complaints ──────────────────────────────────────────────────────────────

class ComplaintCreate(BaseModel):
    complaint_text: str
    train_number: Optional[str] = None
    coach_number: Optional[str] = None
    pnr_number: Optional[str] = None


class ComplaintSubmitResponse(BaseModel):
    complaint_id: str
    category: str
    priority: str
    assigned_department: str
    status: str
    message: str


class NoteOut(BaseModel):
    id: int
    note: str
    created_by: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class ComplaintOut(BaseModel):
    complaint_id: str
    complaint_text: str
    train_number: Optional[str]
    coach_number: Optional[str]
    pnr_number: Optional[str]
    category: Optional[str]
    priority: Optional[str]
    status: str
    assigned_department: Optional[str]
    created_at: datetime
    notes: List[NoteOut] = []

    class Config:
        from_attributes = True


# ─── Staff ───────────────────────────────────────────────────────────────────

class StatusUpdateRequest(BaseModel):
    complaint_id: str
    status: str
    note: Optional[str] = None


# ─── Admin Dashboard ─────────────────────────────────────────────────────────

class DashboardKPIs(BaseModel):
    total: int
    resolved: int
    pending: int
    in_progress: int
    avg_resolution_time: Optional[float]
    category_distribution: dict
    trend: List[dict]


class HotspotItem(BaseModel):
    train_number: str
    coach_number: Optional[str]
    complaint_count: int
    top_category: str
