import { useState } from "react";
import { BookOpen } from "lucide-react";
import { listDocuments } from "../api";

export default function LoginGate({ onSuccess }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setChecking(true);
    setError("");
    try {
      await listDocuments({ password });
      localStorage.setItem("school_rag_password", password);
      onSuccess(password);
    } catch (err) {
      if (err.message?.includes("Invalid or missing access password")) {
        setError("That password didn't work. Ask your teacher for the class access code.");
      } else if (err.message === "Failed to fetch") {
        setError("Can't reach the server. Is the backend running, and is VITE_API_BASE_URL correct?");
      } else {
        setError(`Error: ${err.message}`);
      }
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-6">
          <div className="w-10 h-10 rounded-full bg-marker flex items-center justify-center">
            <BookOpen size={20} className="text-paper" strokeWidth={2.5} />
          </div>
          <span className="font-display text-2xl font-semibold text-ink">dataQapps Study Desk</span>
        </div>
        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-paper-line rounded-2xl p-6 shadow-sm"
        >
          <label className="block text-sm font-medium text-ink-soft mb-2">
            Class access code
          </label>
          <input
            autoFocus
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter the code your teacher shared"
            className="w-full rounded-lg border border-paper-line px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-marker focus:border-marker"
          />
          {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
          <button
            type="submit"
            disabled={checking || !password}
            className="mt-4 w-full rounded-lg bg-marker text-white font-medium py-2.5 hover:bg-marker-dark transition-colors disabled:opacity-50"
          >
            {checking ? "Entering into the Classroom…" : "Enter classroom"}
          </button>
        </form>
      </div>
    </div>
  );
}
