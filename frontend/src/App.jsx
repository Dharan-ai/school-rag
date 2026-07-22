import { useEffect, useState, useCallback } from "react";
import LoginGate from "./components/LoginGate";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import { listDocuments } from "./api";

export default function App() {
  const [password, setPassword] = useState(() => localStorage.getItem("school_rag_password") || "");
  const [authed, setAuthed] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [subjectFilter, setSubjectFilter] = useState("");

  const refreshDocuments = useCallback(async (pwd) => {
    try {
      const docs = await listDocuments({ password: pwd || password });
      setDocuments(docs);
    } catch (_) {
      // silently ignore; LoginGate handles auth failures on first entry
    }
  }, [password]);

  useEffect(() => {
    if (password) {
      listDocuments({ password })
        .then((docs) => {
          setDocuments(docs);
          setAuthed(true);
        })
        .catch(() => {
          localStorage.removeItem("school_rag_password");
          setPassword("");
        });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!authed) {
    return (
      <LoginGate
        onSuccess={(pwd) => {
          setPassword(pwd);
          setAuthed(true);
          refreshDocuments(pwd);
        }}
      />
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar
        password={password}
        documents={documents}
        onDocumentsChange={() => refreshDocuments(password)}
        subjectFilter={subjectFilter}
        onSubjectFilterChange={setSubjectFilter}
      />
      <ChatWindow password={password} subjectFilter={subjectFilter} hasDocuments={documents.length > 0} />
    </div>
  );
}
