import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, ArrowLeft } from "lucide-react";
import { getStandards } from "../api";

const ORDINAL = {
  1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th",
  7: "7th", 8: "8th", 9: "9th", 10: "10th", 11: "11th", 12: "12th",
};

export default function ClassroomPickerPage({ password }) {
  const navigate = useNavigate();
  const [counts, setCounts] = useState({});

  useEffect(() => {
    getStandards({ password }).then(setCounts).catch(() => setCounts({}));
  }, [password]);

  return (
    <div className="min-h-screen bg-paper px-6 py-10">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-ink-soft hover:text-ink text-sm mb-6"
        >
          <ArrowLeft size={16} /> Home
        </button>

        <h1 className="font-display text-3xl font-semibold text-ink mb-2">Choose your class</h1>
        <p className="text-ink-soft mb-8">
          Pick your standard to see only the textbooks and notes uploaded for that class.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Object.keys(ORDINAL).map((std) => (
            <button
              key={std}
              onClick={() => navigate(`/classroom/${std}`)}
              className="group bg-surface border border-paper-line rounded-2xl p-5 text-left hover:border-marker hover:shadow-md transition-all"
            >
              <GraduationCap size={22} className="text-marker mb-3" />
              <p className="font-display text-lg font-semibold text-ink">
                {ORDINAL[std]} Standard
              </p>
              <p className="text-xs text-ink-soft mt-1">
                {counts[std] ? `${counts[std]} document${counts[std] > 1 ? "s" : ""}` : "No materials yet"}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
