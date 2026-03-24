from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, text
from typing import Optional
from datetime import datetime, timedelta, date

from app.database import get_db
from app import models
from app.auth import require_admin

router = APIRouter()


@router.get("/dashboard")
def get_dashboard(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    """Admin dashboard KPIs, category distribution, and complaint trend."""
    query = db.query(models.Complaint)

    if start_date:
        query = query.filter(models.Complaint.created_at >= start_date)
    if end_date:
        query = query.filter(models.Complaint.created_at <= end_date + " 23:59:59")

    complaints = query.all()

    total = len(complaints)
    resolved = sum(1 for c in complaints if c.status == "Resolved")
    pending = sum(1 for c in complaints if c.status == "Pending")
    in_progress = sum(1 for c in complaints if c.status == "In Progress")

    # Average resolution time in hours
    resolved_complaints = [
        c for c in complaints if c.status == "Resolved" and c.resolved_at
    ]
    avg_resolution = None
    if resolved_complaints:
        deltas = [(c.resolved_at - c.created_at).total_seconds() / 3600 for c in resolved_complaints]
        avg_resolution = round(sum(deltas) / len(deltas), 1)

    # Category distribution
    cat_dist = {}
    for c in complaints:
        if c.category:
            cat_dist[c.category] = cat_dist.get(c.category, 0) + 1

    # Trend: last 30 days
    today = date.today()
    trend_data = []
    for i in range(29, -1, -1):
        day = today - timedelta(days=i)
        day_str = day.isoformat()
        count = sum(1 for c in complaints if c.created_at and c.created_at.date() == day)
        trend_data.append({"date": day_str, "count": count})

    return {
        "total": total,
        "resolved": resolved,
        "pending": pending,
        "in_progress": in_progress,
        "avg_resolution_time": avg_resolution,
        "category_distribution": cat_dist,
        "trend": trend_data,
    }


@router.get("/hotspots")
def get_hotspots(
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    """Returns train+coach combinations with the most recurring complaints."""
    # Group by train_number + coach_number
    results = (
        db.query(
            models.Complaint.train_number,
            models.Complaint.coach_number,
            func.count(models.Complaint.id).label("complaint_count"),
        )
        .filter(models.Complaint.train_number.isnot(None))
        .group_by(models.Complaint.train_number, models.Complaint.coach_number)
        .order_by(func.count(models.Complaint.id).desc())
        .limit(limit)
        .all()
    )

    hotspots = []
    for row in results:
        # Find top category for this hotspot
        top_cat_row = (
            db.query(
                models.Complaint.category,
                func.count(models.Complaint.id).label("cnt"),
            )
            .filter(
                models.Complaint.train_number == row.train_number,
                models.Complaint.coach_number == row.coach_number,
            )
            .group_by(models.Complaint.category)
            .order_by(func.count(models.Complaint.id).desc())
            .first()
        )
        hotspots.append({
            "train_number": row.train_number,
            "coach_number": row.coach_number,
            "complaint_count": row.complaint_count,
            "top_category": top_cat_row.category if top_cat_row else "Other",
        })

    return hotspots
