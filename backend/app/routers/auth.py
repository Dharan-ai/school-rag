from fastapi import APIRouter, Header, HTTPException
from app.auth import get_role

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/verify")
async def verify(x_app_password: str = Header(default="")):
    role = get_role(x_app_password)
    if role is None:
        raise HTTPException(status_code=401, detail="Invalid access code")
    return {"role": role}
