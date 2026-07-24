const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function authHeaders(password) {
  return { "X-App-Password": password || "" };
}

async function handle(res) {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch (_) {}
    throw new Error(detail);
  }
  return res.json();
}

export async function verifyAccess({ password }) {
  const res = await fetch(`${API_BASE}/api/auth/verify`, {
    method: "POST",
    headers: authHeaders(password),
  });
  return handle(res); // { role: "student" | "teacher" }
}

export async function uploadDocument({ file, standard, subject, password }) {
  const form = new FormData();
  form.append("file", file);
  form.append("standard", standard);
  form.append("subject", subject || "");
  const res = await fetch(`${API_BASE}/api/upload`, {
    method: "POST",
    headers: authHeaders(password),
    body: form,
  });
  return handle(res);
}

export async function askQuestion({ question, standard, subjectFilter, password }) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(password) },
    body: JSON.stringify({ question, standard, subject_filter: subjectFilter || null }),
  });
  return handle(res);
}

export async function listDocuments({ password, standard }) {
  const url = new URL(`${API_BASE}/api/documents`);
  if (standard) url.searchParams.set("standard", standard);
  const res = await fetch(url, { headers: authHeaders(password) });
  return handle(res);
}

export async function getStandards({ password }) {
  const res = await fetch(`${API_BASE}/api/standards`, {
    headers: authHeaders(password),
  });
  return handle(res);
}

export async function deleteDocument({ documentId, password }) {
  const res = await fetch(`${API_BASE}/api/documents/${documentId}`, {
    method: "DELETE",
    headers: authHeaders(password),
  });
  return handle(res);
}
