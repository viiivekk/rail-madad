"""
Seed the database with default admin and staff users.
Called automatically on server startup.
"""
import logging
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app import models
from app.auth import hash_password

logger = logging.getLogger(__name__)

DEFAULT_USERS = [
    {
        "name": "Super Admin",
        "email": "admin@railmadad.in",
        "password": "admin123",
        "role": "admin",
        "department": "Administration",
    },
    {
        "name": "Ravi Kumar",
        "email": "staff@railmadad.in",
        "password": "staff123",
        "role": "staff",
        "department": "Housekeeping Staff",
    },
    {
        "name": "Priya Sharma",
        "email": "electrician@railmadad.in",
        "password": "staff123",
        "role": "staff",
        "department": "Electrician",
    },
    {
        "name": "Amit Singh",
        "email": "rpf@railmadad.in",
        "password": "staff123",
        "role": "staff",
        "department": "RPF (Railway Protection Force)",
    },
    {
        "name": "Sunita Patel",
        "email": "hr@railmadad.in",
        "password": "staff123",
        "role": "staff",
        "department": "HR & Vigilance",
    },
    {
        "name": "Mohan Das",
        "email": "stationmanager@railmadad.in",
        "password": "staff123",
        "role": "staff",
        "department": "Station Manager",
    },
    {
        "name": "Deepa Rao",
        "email": "customerservice@railmadad.in",
        "password": "staff123",
        "role": "staff",
        "department": "Customer Service",
    },
]


def seed_database():
    db: Session = SessionLocal()
    try:
        for u in DEFAULT_USERS:
            existing = db.query(models.User).filter(models.User.email == u["email"]).first()
            if not existing:
                user = models.User(
                    name=u["name"],
                    email=u["email"],
                    password_hash=hash_password(u["password"]),
                    role=u["role"],
                    department=u["department"],
                )
                db.add(user)
                logger.info(f"Seeded user: {u['email']}")
        db.commit()
        logger.info("Database seeding complete.")
    except Exception as e:
        logger.error(f"Seeding failed: {e}")
        db.rollback()
    finally:
        db.close()
