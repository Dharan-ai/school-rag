import { useRef, useState } from "react";
import { BookOpen, Upload, Trash2, Loader2, FileText } from "lucide-react";
import { uploadDocument, deleteDocument } from "../api";

export default function Sidebar({ password, documents, onDocumentsChange, subjectFilter, onSubjectFilterChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [pendingSubject, setPendingSubject] = useState("");

  const subjects = Array.from(new Set(documents.map((d) => d.subject).filter(Boolean)));

  async function handleFiles(fileList) {
    setUploadError("");
    setUploading(true);
    try {
      for (const file of Array.from(fileList)) {
        await uploadDocument({ file, subject: pendingSubject, password });
      }
      onDocumentsChange();
    } catch (err) {
      setUploadError(err.message || "Upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  async function handleDelete(documentId) {
    setDeleteError("");
    setDeletingId(documentId);
    try {
      await deleteDocument({ documentId, password });
      onDocumentsChange();
    } catch (err) {
      setDeleteError(err.message || "Delete failed.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <aside className="w-72 shrink-0 bg-panel text-paper flex flex-col h-screen">
      <div className="px-5 py-5 flex items-center gap-2 border-b border-white/10">
        <div className="w-8 h-8 rounded-full bg-marker flex items-center justify-center shrink-0">
          <BookOpen size={16} className="text-paper" strokeWidth={2.5} />
        </div>
        <span className="font-display text-lg font-semibold">dataQapps Study Desk</span>
      </div>

      <div className="px-5 py-4 border-b border-white/10">
        <label className="block text-xs uppercase tracking-wide text-paper/50 mb-2">
          Subject / class tag (optional)
        </label>
        <input
          value={pendingSubject}
          onChange={(e) => setPendingSubject(e.target.value)}
          placeholder="e.g. Class 10 Science"
          className="w-full rounded-lg bg-panel-soft border border-white/10 px-3 py-2 text-sm text-paper placeholder:text-paper/40 outline-none focus:ring-2 focus:ring-marker"
        />

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.pptx,.txt,.md"
          className="hidden"
          onChange={(e) => e.target.files.length && handleFiles(e.target.files)}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="mt-3 w-full flex items-center justify-center gap-2 rounded-lg bg-marker hover:bg-marker-dark transition-colors text-white text-sm font-medium py-2.5 disabled:opacity-60"
        >
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {uploading ? "Indexing…" : "Upload textbook / notes"}
        </button>
        {uploadError && <p className="text-xs text-red-300 mt-2">{uploadError}</p>}
        <p className="text-[11px] text-paper/40 mt-2">PDF, DOCX, PPTX, TXT — up to 25MB each</p>
      </div>

      {subjects.length > 0 && (
        <div className="px-5 py-3 border-b border-white/10">
          <label className="block text-xs uppercase tracking-wide text-paper/50 mb-2">
            Filter answers by subject
          </label>
          <select
            value={subjectFilter}
            onChange={(e) => onSubjectFilterChange(e.target.value)}
            className="w-full rounded-lg bg-panel-soft border border-white/10 px-3 py-2 text-sm text-paper outline-none focus:ring-2 focus:ring-marker"
          >
            <option value="">All subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-4">
        <p className="text-xs uppercase tracking-wide text-paper/50 mb-3">
          Library ({documents.length})
        </p>
        {deleteError && <p className="text-xs text-red-300 mb-2">{deleteError}</p>}
        {documents.length === 0 && (
          <p className="text-sm text-paper/40">
            No materials yet. Upload a textbook chapter or syllabus to get started.
          </p>
        )}
        <ul className="space-y-2">
          {documents.map((doc) => (
            <li
              key={doc.document_id}
              className="group flex items-start gap-2 rounded-lg bg-panel-soft/60 px-3 py-2.5"
            >
              <FileText size={15} className="mt-0.5 text-marker shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-paper truncate">{doc.document_name}</p>
                <p className="text-[11px] text-paper/40">
                  {doc.subject ? `${doc.subject} · ` : ""}{doc.chunk_count} chunks
                </p>
              </div>
              <button
                onClick={() => handleDelete(doc.document_id)}
                disabled={deletingId === doc.document_id}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-paper/40 hover:text-red-300 shrink-0 disabled:opacity-100"
                title="Remove document"
              >
                {deletingId === doc.document_id ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
