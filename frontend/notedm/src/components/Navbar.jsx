import { Link } from "react-router-dom";
import { LogOutIcon, PlusIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-10 border-b border-orange-500/20 bg-gradient-to-r from-black via-green-900/95 to-green-800 shadow-lg shadow-orange-950/30 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-row gap-2 items-center">
            <img src="/logo.svg" alt="Notes app logo" className="w-8 h-8 rounded-lg" />
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-500 via-green-500 to-teal-300 bg-clip-text text-transparent">
              NoteX
            </h1>
            {user && (
              <span className="badge badge-outline badge-success uppercase text-xs ml-1 hidden sm:inline-flex">
                {user.plan}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/create" className="btn btn-success btn-sm sm:btn-md outline-none">
              <PlusIcon className="size-4 sm:size-5" />
              <span>New Note</span>
            </Link>
            {user && (
              <button
                type="button"
                onClick={logout}
                className="btn btn-ghost btn-sm text-base-content/80 hover:text-error outline-none"
                title="Logout"
              >
                <LogOutIcon className="size-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;