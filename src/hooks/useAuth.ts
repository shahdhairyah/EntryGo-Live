import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase";
import { getAppEnv } from "@/lib/env";

interface AuthState {
  session: Session | null;
  user: User | null;
  loading: boolean;
  configError: string | null;
}

export function useAuth(): AuthState {
  const env = getAppEnv();
  const [state, setState] = useState<AuthState>({
    session: null,
    user: null,
    loading: env.isConfigured,
    configError: env.isConfigured
      ? null
      : "Supabase environment variables are missing. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY."
  });

  useEffect(() => {
    if (!env.isConfigured) return;

    const sb = getSupabaseClient();
    let mounted = true;

    sb.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setState({
        session: data.session,
        user: data.session?.user ?? null,
        loading: false,
        configError: null
      });
    });

    const { data: listener } = sb.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setState({
        session,
        user: session?.user ?? null,
        loading: false,
        configError: null
      });
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [env.isConfigured]);

  return state;
}
