from pydantic import BaseModel
from typing import Optional


class ChatRequest(BaseModel):
    question: str
    subject_filter: Optional[str] = None  # e.g. "Class 10 Science", filter by document tag


class Source(BaseModel):
    document_name: str
    subject: Optional[str] = None
    chunk_text: str
    page: Optional[int] = None
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[Source]


class DocumentInfo(BaseModel):
    document_id: str
    document_name: str
    subject: Optional[str] = None
    chunk_count: int


class UploadResponse(BaseModel):
    document_id: str
    document_name: str
    chunk_count: int
    message: str
