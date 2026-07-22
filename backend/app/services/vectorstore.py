import uuid
from qdrant_client import QdrantClient
from qdrant_client.http import models as qmodels
from app.config import get_settings

settings = get_settings()

_client = QdrantClient(url=settings.qdrant_url, api_key=settings.qdrant_api_key)


FILTERABLE_FIELDS = ["document_id", "subject"]


def ensure_collection():
    collections = [c.name for c in _client.get_collections().collections]
    if settings.qdrant_collection not in collections:
        _client.create_collection(
            collection_name=settings.qdrant_collection,
            vectors_config=qmodels.VectorParams(
                size=settings.embedding_dim, distance=qmodels.Distance.COSINE
            ),
        )
        _create_missing_indexes()
        return

    # If the collection exists but was created with a different embedding size
    # (e.g. left over from an older embedding model), recreate it to match.
    info = _client.get_collection(settings.qdrant_collection)
    current_size = info.config.params.vectors.size
    if current_size != settings.embedding_dim:
        _client.delete_collection(settings.qdrant_collection)
        _client.create_collection(
            collection_name=settings.qdrant_collection,
            vectors_config=qmodels.VectorParams(
                size=settings.embedding_dim, distance=qmodels.Distance.COSINE
            ),
        )

    _create_missing_indexes()


def _create_missing_indexes():
    """Qdrant Cloud requires an explicit payload index before you can filter or
    delete-by-filter on a field. Safe to call repeatedly -- skips fields already indexed."""
    info = _client.get_collection(settings.qdrant_collection)
    existing = set((info.payload_schema or {}).keys())
    for field in FILTERABLE_FIELDS:
        if field not in existing:
            _client.create_payload_index(
                collection_name=settings.qdrant_collection,
                field_name=field,
                field_schema=qmodels.PayloadSchemaType.KEYWORD,
            )


def upsert_chunks(document_id: str, document_name: str, subject: str | None,
                   chunks: list[dict], vectors: list[list[float]]):
    points = []
    for chunk, vector in zip(chunks, vectors):
        points.append(
            qmodels.PointStruct(
                id=str(uuid.uuid4()),
                vector=vector,
                payload={
                    "document_id": document_id,
                    "document_name": document_name,
                    "subject": subject,
                    "page": chunk["page"],
                    "text": chunk["text"],
                },
            )
        )
    _client.upsert(collection_name=settings.qdrant_collection, points=points)


def search(query_vector: list[float], top_k: int, subject_filter: str | None = None):
    ensure_collection()
    query_filter = None
    if subject_filter:
        query_filter = qmodels.Filter(
            must=[qmodels.FieldCondition(key="subject", match=qmodels.MatchValue(value=subject_filter))]
        )
    results = _client.query_points(
        collection_name=settings.qdrant_collection,
        query=query_vector,
        limit=top_k,
        query_filter=query_filter,
        with_payload=True,
    )
    return results.points


def list_documents() -> list[dict]:
    """Aggregate distinct documents by scrolling all points (fine for small/medium libraries)."""
    ensure_collection()
    docs: dict[str, dict] = {}
    next_offset = None
    while True:
        records, next_offset = _client.scroll(
            collection_name=settings.qdrant_collection,
            limit=256,
            offset=next_offset,
            with_payload=True,
            with_vectors=False,
        )
        for r in records:
            doc_id = r.payload.get("document_id")
            if doc_id not in docs:
                docs[doc_id] = {
                    "document_id": doc_id,
                    "document_name": r.payload.get("document_name"),
                    "subject": r.payload.get("subject"),
                    "chunk_count": 0,
                }
            docs[doc_id]["chunk_count"] += 1
        if next_offset is None:
            break
    return list(docs.values())


def delete_document(document_id: str):
    ensure_collection()
    _client.delete(
        collection_name=settings.qdrant_collection,
        points_selector=qmodels.FilterSelector(
            filter=qmodels.Filter(
                must=[qmodels.FieldCondition(key="document_id", match=qmodels.MatchValue(value=document_id))]
            )
        ),
    )
