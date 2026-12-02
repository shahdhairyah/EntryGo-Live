import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, Settings, QrCode, LayoutDashboard, WifiOff } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { signOut } from "@/services/auth.service";
import { useToastStore } from "@/stores/toastStore";

export function Navbar() {
  const { user } = useAuth();
  const online = useOnlineStatus();
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut();
      addToast("Signed out successfully", "success");
      navigate("/login");
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to sign out", "error");
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      isActive
        ? "bg-sky-500/15 text-sky-300 border border-sky-500/30"
        : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090D16]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/icons/logo.png"
              alt="EntryGo"
              className="h-9 w-9 rounded-xl border border-sky-500/30 shadow-md shadow-sky-500/10"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-xl font-bold tracking-wide text-white">
                  EntryGo
                </span>
                <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                  2.0
                </span>
              </div>
              <span className="hidden text-[11px] text-slate-400 sm:block">
                by shahdhairyah.in
              </span>
            </div>
          </Link>
        </div>

        <nav className="hidden items-center gap-2 md:flex" aria-label="Main navigation">
          {user && (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </span>
              </NavLink>
              <NavLink to="/events" className={navLinkClass}>
                Events
              </NavLink>
            </>
          )}
          <NavLink to="/gate" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <QrCode className="h-4 w-4" />
              Gate Scanner
            </span>
          </NavLink>
          <NavLink to="/p" className={navLinkClass}>
            Pass View
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          {!online && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300">
              <WifiOff className="h-3.5 w-3.5" />
              Offline
            </span>
          )}

          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                to="/settings"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/40"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/20 text-[11px] font-bold text-sky-300">
                  {(user.email?.[0] || "O").toUpperCase()}
                </span>
                <span className="max-w-[140px] truncate">{user.email}</span>
                <Settings className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500 md:inline-flex"
            >
              Organiser Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="rounded-lg border border-slate-800 p-2 text-slate-300 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-800 bg-slate-950/95 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {user && (
              <>
                <NavLink
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/events"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Events
                </NavLink>
                <NavLink
                  to="/settings"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Settings
                </NavLink>
              </>
            )}
            <NavLink to="/gate" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Gate Scanner
            </NavLink>
            <NavLink to="/p" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Pass View
            </NavLink>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  void handleLogout();
                }}
                className="mt-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-left text-sm font-medium text-rose-300"
              >
                Sign Out
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-1 rounded-lg bg-sky-600 px-3 py-2 text-center text-sm font-semibold text-white"
              >
                Organiser Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
