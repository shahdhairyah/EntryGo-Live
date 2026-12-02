import { getSupabaseClient } from "@/lib/supabase";
import { getAppEnv } from "@/lib/env";

export async function signInWithGoogle(): Promise<void> {
  const sb = getSupabaseClient();
  const { appUrl } = getAppEnv();
  const { error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${appUrl.replace(/\/$/, "")}/auth/callback`
    }
  });
  if (error) throw error;
}

export async function signInWithMagicLink(email: string): Promise<void> {
  const sb = getSupabaseClient();
  const { appUrl } = getAppEnv();
  const { error } = await sb.auth.signInWithOtp({
    email: email.trim(),
    options: {
      emailRedirectTo: `${appUrl.replace(/\/$/, "")}/auth/callback`,
      shouldCreateUser: true
    }
  });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb.auth.signOut();
  if (error) throw error;
}
