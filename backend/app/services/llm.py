from google import genai
from google.genai import types
from app.config import get_settings

settings = get_settings()
_client = genai.Client(api_key=settings.gemini_api_key)

SYSTEM_PROMPT = """You are a friendly study assistant for school students.
Answer the student's question using ONLY the textbook excerpts provided in the context below.
Rules:
- Explain in simple, age-appropriate language a school student can understand.
- If the answer is not contained in the context, say clearly that it isn't covered in the
  uploaded materials, and do not make up facts.
- When helpful, use short bullet points or step-by-step explanations.
- Keep answers focused and not overly long.
- Do not mention "the context" or "excerpts" to the student; just answer naturally as a tutor.
"""


def embed_texts(texts: list[str], task_type: str = "RETRIEVAL_DOCUMENT") -> list[list[float]]:
    """Embed a list of texts with Gemini's embedding model.
    gemini-embedding-001 only accepts one input string per request, so we loop."""
    vectors = []
    for text in texts:
        result = _client.models.embed_content(
            model=settings.embedding_model,
            contents=text,
            config=types.EmbedContentConfig(task_type=task_type),
        )
        vectors.append(result.embeddings[0].values)
    return vectors


def embed_query(text: str) -> list[float]:
    return embed_texts([text], task_type="RETRIEVAL_QUERY")[0]


def generate_answer(question: str, context_chunks: list[str]) -> str:
    context = "\n\n---\n\n".join(context_chunks) if context_chunks else "(no relevant material found)"
    prompt = f"Context from uploaded school materials:\n\n{context}\n\nStudent's question: {question}"
    response = _client.models.generate_content(
        model=settings.generation_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=0.3,
        ),
    )
    return response.text or "I couldn't generate an answer, please try rephrasing your question."
