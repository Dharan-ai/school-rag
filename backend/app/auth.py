from fastapi import Header, HTTPException
from app.config import get_settings

settings = get_settings()


def verify_access(x_app_password: str = Header(default="")):
    """A single shared password gates the app -- simple enough for a classroom,
    good enough to keep random internet traffic from burning your free API quota."""
    if x_app_password != settings.app_access_password:
        raise HTTPException(status_code=401, detail="Invalid or missing access password")
    return True
