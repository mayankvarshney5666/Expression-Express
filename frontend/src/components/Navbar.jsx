
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-4">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Dashboard
        </h2>
        <p className="text-sm text-slate-500">
          Welcome back, {user?.name || user?.email || "User"}
        </p>
      </div>

      <div className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700 hidden md:block">
        {user?.name || "User"}
      </div>
    </header>
  );
}
