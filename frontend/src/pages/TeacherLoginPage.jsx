import { useNavigate } from "react-router-dom";
import PasscodeForm from "../components/PasscodeForm";

export default function TeacherLoginPage({ onLogin }) {
  const navigate = useNavigate();

  return (
    <PasscodeForm
      title="Teacher Login"
      subtitle="Teacher access code"
      expectedRole="teacher"
      backTo="/"
      onVerified={(password, role) => {
        onLogin(password, role);
        navigate("/classroom");
      }}
    />
  );
}
