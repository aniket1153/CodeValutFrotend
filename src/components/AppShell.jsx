import { NavLink, useNavigate } from "react-router-dom";
import { FiCode, FiLayers, FiLogOut, FiSearch, FiZap } from "react-icons/fi";
import { clearAuthSession, getStoredUser } from "../utils/helpers";
import { toastInfo } from "../utils/toast";

function AppShell({ children, search, setSearch, showSearch = true }) {
  const navigate = useNavigate();
  const user = getStoredUser();

  const logout = () => {
    clearAuthSession();
    toastInfo("Logged out");
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm transition shrink-0 ${
      isActive
        ? "bg-[rgba(34,211,166,0.12)] text-[var(--color-accent)]"
        : "text-[var(--color-muted)] hover:bg-white/5 hover:text-white"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `inline-flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-2 text-[11px] transition ${
      isActive
        ? "bg-[rgba(34,211,166,0.12)] text-[var(--color-accent)]"
        : "text-[var(--color-muted)]"
    }`;

  return (
    <div className="app-shell grid-noise">
      <header className="app-header">
        <div className="app-container flex items-center gap-2 py-2.5 sm:gap-4 sm:py-3">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="group flex min-w-0 items-center gap-2"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[rgba(34,211,166,0.15)] text-[var(--color-accent)] transition group-hover:scale-105">
              <FiCode size={18} />
            </span>
            <div className="min-w-0 text-left">
              <div className="truncate text-base font-semibold tracking-tight text-white sm:text-lg">
                CodeVault
              </div>
              <div className="hidden text-[10px] uppercase tracking-[0.18em] text-[var(--color-muted)] sm:block">
                Dev context packs
              </div>
            </div>
          </button>

          <nav className="ml-2 hidden items-center gap-1 md:flex">
            <NavLink to="/dashboard" className={linkClass} end>
              <FiCode size={14} /> Resources
            </NavLink>
            <NavLink to="/packs" className={linkClass}>
              <FiLayers size={14} /> Packs
            </NavLink>
            <NavLink to="/ideas" className={linkClass}>
              <FiZap size={14} /> Ideas
            </NavLink>
          </nav>

          {showSearch && (
            <div className="relative ml-auto hidden max-w-md flex-1 md:block">
              <FiSearch
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 z-[1] -translate-y-1/2 text-[var(--color-muted)]"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, tags, file, notes..."
                className="input-field input-with-icon"
              />
            </div>
          )}

          <div className={`flex shrink-0 items-center gap-2 ${showSearch ? "md:ml-0 ml-auto" : "ml-auto"}`}>
            <div className="hidden text-right text-xs lg:block">
              <div className="max-w-[160px] truncate font-medium text-white">
                {user?.name || "Developer"}
              </div>
              <div className="max-w-[160px] truncate text-[var(--color-muted)]">
                {user?.email || ""}
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-line)] px-2.5 py-2 text-sm text-[var(--color-muted)] transition hover:border-[var(--color-danger)] hover:text-[var(--color-danger)] sm:px-3"
              title="Logout"
              aria-label="Logout"
            >
              <FiLogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile search */}
        {showSearch && (
          <div className="app-container pb-2 md:hidden">
            <div className="relative">
              <FiSearch
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 z-[1] -translate-y-1/2 text-[var(--color-muted)]"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="input-field input-with-icon"
              />
            </div>
          </div>
        )}

        {/* Mobile bottom-style tab nav in header */}
        <div className="app-container flex gap-1 border-t border-[var(--color-line)] py-1.5 md:hidden">
          <NavLink to="/dashboard" className={mobileLinkClass} end>
            <FiCode size={16} />
            <span>Resources</span>
          </NavLink>
          <NavLink to="/packs" className={mobileLinkClass}>
            <FiLayers size={16} />
            <span>Packs</span>
          </NavLink>
          <NavLink to="/ideas" className={mobileLinkClass}>
            <FiZap size={16} />
            <span>Ideas</span>
          </NavLink>
        </div>
      </header>

      <main className="app-container app-main">{children}</main>
    </div>
  );
}

export default AppShell;
