/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_CALENDAR_EMBED_URL?: string;
  readonly VITE_GOOGLE_CALENDAR_EMBED_URL_PAMPANGA?: string;
  readonly VITE_GOOGLE_CALENDAR_EMBED_URL_LAGUNA?: string;
  readonly VITE_GOOGLE_CALENDAR_EMBED_URL_MANILA?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
