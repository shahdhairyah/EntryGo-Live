import { useState, type FormEvent } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Mail, ShieldAlert } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { getAppEnv } from "@/lib/env";
import { signInWithGoogle, signInWithMagicLink } from "@/services/auth.service";
import { useToastStore } from "@/stores/toastStore";

export function LoginPage() {
  const { user, loading, configError } = useAuth();
  const env = getAppEnv();
  const location = useLocation();
  const addToast = useToastStore((s) => s.addToast);

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  if (!loading && user) {
    const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
    return <Navigate to={from || "/dashboard"} replace />;
  }

  const handleGoogle = async () => {
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Google sign-in failed", "error");
      setSubmitting(false);
    }
  };

  const handleMagicLink = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await signInWithMagicLink(email);
      setMagicSent(true);
      addToast("Sign-in link sent! Check your inbox.", "success");
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to send magic link", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-12">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/75 p-8 shadow-2xl">
        <h1 className="font-display text-3xl font-bold text-white">Organiser Sign In</h1>
        <p className="mt-1 text-sm text-slate-400">
          Sign in to create events, import attendees, and monitor live gate check-ins.
        </p>

        {configError && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{configError}</span>
          </div>
        )}

        <div className="mt-6 space-y-4">
          {env.enableGoogleAuth && (
            <button
              type="button"
              disabled={submitting || Boolean(configError)}
              onClick={handleGoogle}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-50"
            >
              Continue with Google
            </button>
          )}

          {env.enableEmailAuth && (
            <form onSubmit={handleMagicLink} className="space-y-3 border-t border-slate-800 pt-4">
              <label className="block text-xs font-medium text-slate-300" htmlFor="login-email">
                Email Magic Link
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="organiser@college.edu"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting || Boolean(configError)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/15 px-4 py-2.5 text-sm font-semibold text-sky-300 hover:bg-sky-500/25 disabled:opacity-50"
              >
                <Mail className="h-4 w-4" />
                {magicSent ? "Link Sent — Check Inbox" : "Send Sign-In Link"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
