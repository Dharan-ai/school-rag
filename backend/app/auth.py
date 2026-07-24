from fastapi import Header, HTTPException
from app.config import get_settings

settings = get_settings()


def get_role(x_app_password: str) -> str | None:
    if x_app_password and x_app_password == settings.teacher_access_password:
        return "teacher"
    if x_app_password and x_app_password == settings.student_access_password:
        return "student"
    return None


def verify_access(x_app_password: str = Header(default="")):
    """Allows either a student or a teacher passcode -- used for read/chat endpoints."""
    role = get_role(x_app_password)
    if role is None:
        raise HTTPException(status_code=401, detail="Invalid or missing access password")
    return role


def verify_teacher(x_app_password: str = Header(default="")):
    """Only the teacher passcode passes -- used for upload/delete endpoints."""
    role = get_role(x_app_password)
    if role != "teacher":
        raise HTTPException(status_code=403, detail="This action requires the teacher access code")
    return role
