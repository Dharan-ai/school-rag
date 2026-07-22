from fastapi import APIRouter, Depends, HTTPException

from app.models import DocumentInfo
from app.services import vectorstore
from app.auth import verify_access

router = APIRouter(prefix="/api", tags=["documents"])


@router.get("/documents", response_model=list[DocumentInfo], dependencies=[Depends(verify_access)])
async def get_documents():
    try:
        return vectorstore.list_documents()
    except Exception as e:
        raise HTTPException(500, f"Could not reach the vector database: {e}")


@router.delete("/documents/{document_id}", dependencies=[Depends(verify_access)])
async def delete_document(document_id: str):
    try:
        vectorstore.delete_document(document_id)
    except Exception as e:
        raise HTTPException(500, f"Could not delete document: {e}")
    return {"message": "Document deleted."}
