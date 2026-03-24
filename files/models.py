from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.database import Base


class UserRole(str, enum.Enum):
    admin = "admin"
    staff = "staff"


class ComplaintStatus(str, enum.Enum):
    pending = "Pending"
    assigned = "Assigned"
    in_progress = "In Progress"
    resolved = "Resolved"


class ComplaintPriority(str, enum.Enum):
    low = "Low"
    medium = "Medium"
    high = "High"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    department = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    complaints = relationship("Complaint", back_populates="assigned_user")


class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(String(50), unique=True, index=True, nullable=False)
    complaint_text = Column(Text, nullable=False)
    train_number = Column(String(20), nullable=True)
    coach_number = Column(String(20), nullable=True)
    pnr_number = Column(String(20), nullable=True)
    category = Column(String(50), nullable=True)
    priority = Column(String(20), nullable=True)
    status = Column(String(30), default="Pending", nullable=False)
    assigned_department = Column(String(100), nullable=True)
    assigned_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    assigned_user = relationship("User", back_populates="complaints")
    notes = relationship("ComplaintNote", back_populates="complaint", cascade="all, delete-orphan")


class ComplaintNote(Base):
    __tablename__ = "complaint_notes"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(String(50), ForeignKey("complaints.complaint_id", ondelete="CASCADE"), nullable=False)
    note = Column(Text, nullable=False)
    created_by = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    complaint = relationship("Complaint", back_populates="notes")
