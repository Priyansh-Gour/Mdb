import { User as SupabaseUser } from "@supabase/supabase-js";

export type Role = "student" | "teacher" | "admin";

export interface Profile {
    id: string;
    username: string;
    role: Role;
    email?: string;
    created_at?: string;
    updated_at?: string;
}

export interface User {
    loggedIn: boolean;
    username: string;
    role: Role;
    email: string;
    id: string;
}

export interface AuthState {
    user: User | null;
    loading: boolean;
    initialized: boolean;
}

export interface AuthContextType extends AuthState {
    login: (email: string, password: string) => Promise<void>;
    register: (username: string, email: string, password: string, role: Role) => Promise<void>;
    logout: () => Promise<void>;
    resetPassword: (email: string) => Promise<void>;
    updatePassword: (newPassword: string) => Promise<void>;
}

export interface LoginFormData {
    email: string;
    password: string;
    rememberMe?: boolean;
}

export interface RegisterFormData {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: Role;
    acceptTerms: boolean;
}
