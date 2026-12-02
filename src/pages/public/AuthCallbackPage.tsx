import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSupabaseClient } from "@/lib/supabase";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ErrorState } from "@/components/ui/ErrorState";

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sb = getSupabaseClient();
    sb.auth.getSession().then(({ data, error: sessionErr }) => {
      if (sessionErr) {
        setError(sessionErr.message);
        return;
      }
      if (data.session) {
        navigate("/dashboard", { replace: true });
      } else {
        setError("Authentication session could not be established. Please try signing in again.");
      }
    });
  }, [navigate]);

  if (error) {
    return (
      <div className="py-12">
        <ErrorState
          title="Authentication Error"
          message={error}
          onRetry={() => navigate("/login")}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md py-12">
      <LoadingSkeleton className="h-40 w-full" />
      <p className="mt-4 text-center text-sm text-slate-400">Completing sign-in...</p>
    </div>
  );
}
