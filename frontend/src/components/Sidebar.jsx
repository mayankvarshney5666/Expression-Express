
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `block rounded-lg px-4 py-3 text-sm font-medium transition ${
      isActive
        ? "bg-indigo-600 text-white"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <aside className="
      flex w-full flex-row md:flex-col bg-slate-900 p-5 text-white
      md:sticky md:top-0 md:h-screen md:min-h-0 md:w-64
      md:shrink-0 md:self-start justify-between
    ">
      <h1 className="md:mb-10 md:text-2xl font-bold ">
        Expression Express
      </h1>

      <nav className="flex-1 space-y-2 hidden md:block">
        <NavLink to="/dashboard" className={linkClass}>
          Dashboard
        </NavLink>

        <NavLink to="/transactions" className={linkClass}>
          Transactions
        </NavLink>
      </nav>

      <button
        onClick={handleLogout}
        className="md:mt-6 rounded-lg px-4 py-0 md:py-3 text-left text-sm font-medium text-red-300 hover:bg-slate-800"
      >
        Logout
      </button>
    </aside>
  );
}
