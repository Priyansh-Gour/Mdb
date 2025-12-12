import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!;
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY!;

// Database type definitions
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          role: "student" | "teacher" | "admin";
          email?: string;
          created_at?: string;
          updated_at?: string;
        };
        Insert: {
          id: string;
          username: string;
          role: "student" | "teacher" | "admin";
          email?: string;
        };
        Update: {
          username?: string;
          role?: "student" | "teacher" | "admin";
          email?: string;
        };
      };
    };
  };
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnon, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
