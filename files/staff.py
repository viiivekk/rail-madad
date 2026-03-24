from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.database import get_db
from app import models
from app.schemas import ComplaintOut, StatusUpdateRequest
from app.auth import require_staff

router = APIRouter()

VALID_STATUSES = ["Assigned", "In Progress", "Resolved"]


@router.get("/complaints", response_model=list[ComplaintOut])
def get_staff_complaints(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_staff),
):
    """Return complaints assigned to the current staff member."""
    # Admin sees all; staff sees only their assigned complaints
    if current_user.role == models.UserRole.admin:
        complaints = db.query(models.Complaint).order_by(
            models.Complaint.created_at.desc()
        ).limit(200).all()
    else:
        complaints = db.query(models.Complaint).filter(
            models.Complaint.assigned_user_id == current_user.id
        ).order_by(models.Complaint.created_at.desc()).all()

    return complaints


@router.put("/update-status")
def update_complaint_status(
    req: StatusUpdateRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_staff),
):
    """Update complaint status and optionally add a resolution note."""
    if req.status not in VALID_STATUSES:
        raise HTTPException(status_code=422, detail=f"Invalid status. Must be one of: {VALID_STATUSES}")

    complaint = db.query(models.Complaint).filter(
        models.Complaint.complaint_id == req.complaint_id
    ).first()

    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    # Ensure staff can only update their own complaints (admin bypasses this)
    if current_user.role != models.UserRole.admin and complaint.assigned_user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this complaint")

    complaint.status = req.status
    if req.status == "Resolved":
        complaint.resolved_at = datetime.now(timezone.utc)

    if req.note and req.note.strip():
        note = models.ComplaintNote(
            complaint_id=complaint.complaint_id,
            note=req.note.strip(),
            created_by=current_user.name,
        )
        db.add(note)

    db.commit()
    return {"message": f"Status updated to '{req.status}'", "complaint_id": req.complaint_id}
