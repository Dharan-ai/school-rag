import { useParams, useNavigate } from "react-router-dom";
import PasscodeForm from "../components/PasscodeForm";

const ORDINAL = {
  1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th",
  7: "7th", 8: "8th", 9: "9th", 10: "10th", 11: "11th", 12: "12th",
};

export default function StudentLoginPage({ onLogin }) {
  const { standard } = useParams();
  const navigate = useNavigate();

  if (!ORDINAL[standard]) {
    navigate("/student");
    return null;
  }

  return (
    <PasscodeForm
      title="Student Login"
      subtitle={`Student access code for ${ORDINAL[standard]} Standard`}
      expectedRole="student"
      backTo="/student"
      onVerified={(password, role) => {
        onLogin(password, role);
        navigate(`/classroom/${standard}`);
      }}
    />
  );
}
