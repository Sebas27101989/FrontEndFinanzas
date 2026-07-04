import { LogIn, UserPlus } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

export function AuthTabs() {
  const navigate = useNavigate();
  const location = useLocation();
  const enLogin = location.pathname === "/login";

  return (
    <div className="mb-6 flex rounded-full bg-slate-100 p-1">
      <button
        type="button"
        onClick={() => navigate("/login")}
        className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2 text-sm font-medium transition ${
          enLogin ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
        }`}
      >
        <LogIn size={16} /> Iniciar Sesión
      </button>
      <button
        type="button"
        onClick={() => navigate("/registro")}
        className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2 text-sm font-medium transition ${
          !enLogin ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
        }`}
      >
        <UserPlus size={16} /> Registrarse
      </button>
    </div>
  );
}
