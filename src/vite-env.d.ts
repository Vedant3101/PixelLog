/// <reference types="vite/client" />

declare global {
  interface ImportMetaEnv {
    readonly VITE_TMDB_API_KEY: string;
    readonly VITE_WATCHMODE_API_KEY: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

export {};
