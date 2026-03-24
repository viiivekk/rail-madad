from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models
from app.schemas import LoginRequest, TokenResponse
from app.auth import verify_password, create_access_token

router = APIRouter()


def authenticate_user(email: str, password: str, role: str, db: Session):
    user = db.query(models.User).filter(
        models.User.email == email,
        models.User.role == role,
    ).first()
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    return user


@router.post("/admin/login", response_model=TokenResponse)
def admin_login(req: LoginRequest, db: Session = Depends(get_db)):
    user = authenticate_user(req.email, req.password, "admin", db)
    token = create_access_token({"sub": str(user.id), "role": "admin"})
    return {
        "access_token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "department": user.department,
        },
    }


@router.post("/staff/login", response_model=TokenResponse)
def staff_login(req: LoginRequest, db: Session = Depends(get_db)):
    user = authenticate_user(req.email, req.password, "staff", db)
    token = create_access_token({"sub": str(user.id), "role": "staff"})
    return {
        "access_token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "department": user.department,
        },
    }
