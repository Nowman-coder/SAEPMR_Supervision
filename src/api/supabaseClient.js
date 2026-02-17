import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "⚠️  Supabase env vars manquantes. Crée un fichier .env.local avec :\n" +
      "REACT_APP_SUPABASE_URL=https://xxx.supabase.co\n" +
      "REACT_APP_SUPABASE_ANON_KEY=eyXXX..."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
