import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import { listDocuments } from "../api";

const ORDINAL = {
  1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th",
  7: "7th", 8: "8th", 9: "9th", 10: "10th", 11: "11th", 12: "12th",
};

export default function ClassroomPage({ password, role }) {
  const { standard } = useParams();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [subjectFilter, setSubjectFilter] = useState("");

  const refresh = useCallback(() => {
    listDocuments({ password, standard }).then(setDocuments).catch(() => setDocuments([]));
  }, [password, standard]);

  useEffect(() => {
    if (!ORDINAL[standard]) {
      navigate("/classroom");
      return;
    }
    setSubjectFilter("");
    refresh();
  }, [standard]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ORDINAL[standard]) return null;

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar
        password={password}
        role={role}
        standard={standard}
        standardLabel={ORDINAL[standard]}
        documents={documents}
        onDocumentsChange={refresh}
        subjectFilter={subjectFilter}
        onSubjectFilterChange={setSubjectFilter}
      />
      <ChatWindow
        password={password}
        standard={standard}
        subjectFilter={subjectFilter}
        hasDocuments={documents.length > 0}
      />
    </div>
  );
}
