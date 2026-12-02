export interface AppEnv {
  supabaseUrl: string;
  supabaseKey: string;
  appUrl: string;
  enableGoogleAuth: boolean;
  enableEmailAuth: boolean;
  enableDemoMode: boolean;
  isConfigured: boolean;
}

const DEFAULT_SUPABASE_URL = "https://pzdjojumxynhlwrwgkbp.supabase.co";
const DEFAULT_SUPABASE_KEY = "sb_publishable_8kYROWQuDTwuHw13E7iBsw_TOLgAGAp";

export function getAppEnv(): AppEnv {
  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL).trim();
  const supabaseKey = (
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    DEFAULT_SUPABASE_KEY
  ).trim();
  const appUrl = (import.meta.env.VITE_APP_URL || window.location.origin).trim();
  const enableGoogleAuth = import.meta.env.VITE_ENABLE_GOOGLE_AUTH !== "false";
  const enableEmailAuth = import.meta.env.VITE_ENABLE_EMAIL_AUTH === "true";
  const enableDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === "true";

  return {
    supabaseUrl,
    supabaseKey,
    appUrl,
    enableGoogleAuth,
    enableEmailAuth,
    enableDemoMode,
    isConfigured: Boolean(supabaseUrl && supabaseKey)
  };
}
