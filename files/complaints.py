from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import uuid
from datetime import datetime

from app.database import get_db
from app import models
from app.schemas import ComplaintCreate, ComplaintSubmitResponse, ComplaintOut
from app.ml.ai_engine import get_ai_engine

router = APIRouter()


def generate_complaint_id() -> str:
    """Generate a unique, human-readable complaint ID."""
    date_str = datetime.utcnow().strftime("%Y%m%d")
    suffix = uuid.uuid4().hex[:6].upper()
    return f"RM-{date_str}-{suffix}"


def find_available_staff(department: str, db: Session) -> models.User | None:
    """Find least-loaded staff in the given department."""
    staff_members = db.query(models.User).filter(
        models.User.role == models.UserRole.staff,
        models.User.department == department,
    ).all()

    if not staff_members:
        return None

    # Pick staff with fewest active complaints
    def active_count(u):
        return db.query(models.Complaint).filter(
            models.Complaint.assigned_user_id == u.id,
            models.Complaint.status.in_(["Assigned", "In Progress"]),
        ).count()

    return min(staff_members, key=active_count)


@router.post("/complaint", response_model=ComplaintSubmitResponse)
def submit_complaint(payload: ComplaintCreate, db: Session = Depends(get_db)):
    """Public endpoint — no auth required. AI classifies and routes complaint."""
    if not payload.complaint_text or len(payload.complaint_text.strip()) < 10:
        raise HTTPException(status_code=422, detail="Complaint text must be at least 10 characters.")

    # AI classification
    engine = get_ai_engine()
    category, priority, department = engine.classify(payload.complaint_text)

    # Auto-routing: find available staff
    assigned_user = find_available_staff(department, db)
    status_val = "Assigned" if assigned_user else "Pending"

    complaint = models.Complaint(
        complaint_id=generate_complaint_id(),
        complaint_text=payload.complaint_text.strip(),
        train_number=payload.train_number,
        coach_number=payload.coach_number,
        pnr_number=payload.pnr_number,
        category=category,
        priority=priority,
        status=status_val,
        assigned_department=department,
        assigned_user_id=assigned_user.id if assigned_user else None,
    )

    db.add(complaint)
    db.commit()
    db.refresh(complaint)

    return ComplaintSubmitResponse(
        complaint_id=complaint.complaint_id,
        category=category,
        priority=priority,
        assigned_department=department,
        status=status_val,
        message=f"Complaint registered successfully! It has been routed to {department}.",
    )


@router.get("/complaint/{complaint_id}", response_model=ComplaintOut)
def get_complaint(complaint_id: str, db: Session = Depends(get_db)):
    """Public tracking endpoint."""
    complaint = db.query(models.Complaint).filter(
        models.Complaint.complaint_id == complaint_id
    ).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint
