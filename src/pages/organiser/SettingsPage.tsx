import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/services/auth.service";
import { useNavigate } from "react-router-dom";
import { useToastStore } from "@/stores/toastStore";

export function SettingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);

  const handleSignOut = async () => {
    await signOut();
    addToast("Signed out", "success");
    navigate("/login");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-3xl font-bold text-white">Account Settings</h1>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Signed-in Organiser
          </p>
          <p className="mt-1 text-base font-medium text-white">{user?.email}</p>
          <p className="text-xs text-slate-500">User ID: {user?.id}</p>
        </div>

        <div className="border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={handleSignOut}
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
