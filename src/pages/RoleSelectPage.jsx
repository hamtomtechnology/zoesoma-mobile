import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const roles = [
  ["admin", "Admin"],
  ["member", "Member"],
  ["client", "Client"],
  ["student", "Student"],
  ["teacher", "Teacher"],
  ["cms", "CMS"],
  ["shop", "Shop"],
];

export default function RoleSelectPage() {
  const navigate = useNavigate();
  const enterStudentDemo = useAuthStore((state) => state.enterStudentDemo);
  const enterTeacherDemo = useAuthStore((state) => state.enterTeacherDemo);
  const [selectedRole, setSelectedRole] = useState("");
  const selectedRoleDetails = roles.find(([key]) => key === selectedRole);
  const continueToLogin = () => {
    if (selectedRoleDetails)
      navigate("/login", {
        state: {
          role: selectedRoleDetails[0],
          roleLabel: selectedRoleDetails[1],
        },
      });
  };
  const openStudentPreview = () => {
    enterStudentDemo();
    navigate("/", { replace: true });
  };
  const openTeacherPreview = () => {
    enterTeacherDemo();
    navigate("/", { replace: true });
  };
  return (
    <main className="role-select-page">
      <button
        className="role-select-back"
        onClick={() => navigate("/onboarding")}
        aria-label="Back to onboarding"
        title="Back to onboarding"
      >
        <ArrowLeft size={21} />
      </button>
      <header className="role-select-header">
        <h1>Choose your role to continue</h1>
      </header>
      <section className="role-select-form">
        <label htmlFor="workspace-role">Select role</label>
        <div className="role-select-field">
          <select
            id="workspace-role"
            value={selectedRole}
            onChange={(event) => setSelectedRole(event.target.value)}
          >
            <option value="">Choose a role</option>
            {roles.map(([key, title]) => (
              <option key={key} value={key}>
                {title}
              </option>
            ))}
          </select>
          <ArrowRight size={18} aria-hidden="true" />
        </div>
        <button
          className="role-select-continue"
          onClick={continueToLogin}
          disabled={!selectedRole}
        >
          Continue <ArrowRight size={18} />
        </button>
        {selectedRole === "student" && (
          <button
            type="button"
            className="demo-access-button"
            onClick={openStudentPreview}
          >
            Preview Student account
          </button>
        )}
        {selectedRole === "teacher" && (
          <button type="button" className="demo-access-button" onClick={openTeacherPreview}>
            Preview Teacher account
          </button>
        )}
      </section>
    </main>
  );
}
