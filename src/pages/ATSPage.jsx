import { useNavigate } from "react-router-dom";
import ATSChecker from "../components/ATSChecker";

function ATSPage() {
  const navigate = useNavigate();

  return (
    <main className="ats-page-shell">
      <ATSChecker variant="page" onClose={() => navigate("/")} />
    </main>
  );
}

export default ATSPage;
