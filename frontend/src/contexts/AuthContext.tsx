import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { AuthContextType, User, Profile, Role } from "@/types/auth.types";
import { AuthError } from "@supabase/supabase-js";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Initialize auth state from Supabase session
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        // Get current session
        const { data: { session } } = await supabase.auth.getSession();

        if (!mounted) return;

        if (session?.user) {
          console.log("[AuthContext] Initializing with session for:", session.user.email);
          
          // Fetch user profile with timeout
          try {
            const profilePromise = supabase
              .from("profiles")
              .select("*")
              .eq("id", session.user.id)
              .single();
            
            const timeoutPromise = new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error("Profile fetch timeout")), 5000)
            );

            const { data: profile, error } = await Promise.race([
              profilePromise,
              timeoutPromise
            ]).catch((err) => {
              console.warn("[AuthContext] Init profile fetch failed:", err);
              return { data: null, error: err };
            });

            if (mounted) {
              if (profile) {
                console.log("[AuthContext] Profile loaded:", (profile as Profile).username);
                setUser({
                  loggedIn: true,
                  username: (profile as Profile).username,
                  role: (profile as Profile).role as Role,
                  email: session.user.email || "",
                  id: session.user.id,
                });
              } else {
                // Fallback: use session metadata
                console.warn("[AuthContext] Using fallback data on init");
                const metadata = session.user.user_metadata;
                setUser({
                  loggedIn: true,
                  username: metadata?.username || session.user.email?.split('@')[0] || "User",
                  role: (metadata?.role as Role) || "student",
                  email: session.user.email || "",
                  id: session.user.id,
                });
              }
            }
          } catch (err) {
            console.error("[AuthContext] Critical error in init:", err);
            // Last resort: use email as username
            if (mounted) {
              setUser({
                loggedIn: true,
                username: session.user.email?.split('@')[0] || "User",
                role: "student",
                email: session.user.email || "",
                id: session.user.id,
              });
            }
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
      } finally {
        if (mounted) {
          setInitialized(true);
        }
      }
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;

        console.log("[AuthContext] Auth state change:", event, session?.user?.email);

        if (event === "SIGNED_OUT") {
          setUser(null);
          setLoading(false);
        } else if (session?.user) {
          // Fetch updated profile with timeout
          try {
            console.log("[AuthContext] Fetching profile for user:", session.user.id);
            
            // Add timeout to prevent hanging
            const profilePromise = supabase
              .from("profiles")
              .select("*")
              .eq("id", session.user.id)
              .single();
            
            const timeoutPromise = new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error("Profile fetch timeout")), 5000)
            );

            const { data: profile, error } = await Promise.race([
              profilePromise,
              timeoutPromise
            ]).catch((err) => {
              console.error("[AuthContext] Profile fetch failed:", err);
              // Use fallback from session metadata
              return {
                data: null,
                error: err
              };
            });

            if (error || !profile) {
              console.warn("[AuthContext] Using fallback user data from session");
              // Fallback: use metadata from registration
              const metadata = session.user.user_metadata;
              if (mounted) {
                setUser({
                  loggedIn: true,
                  username: metadata?.username || session.user.email?.split('@')[0] || "User",
                  role: (metadata?.role as Role) || "student",
                  email: session.user.email || "",
                  id: session.user.id,
                });
                setLoading(false);
              }
              return;
            }

            if (mounted && profile) {
              console.log("[AuthContext] Successfully fetched profile:", (profile as Profile).username);
              setUser({
                loggedIn: true,
                username: (profile as Profile).username,
                role: (profile as Profile).role as Role,
                email: session.user.email || "",
                id: session.user.id,
              });
              setLoading(false);
            }
          } catch (error) {
            console.error("[AuthContext] Critical error in onAuthStateChange:", error);
            // Last resort fallback
            if (mounted) {
              setUser({
                loggedIn: true,
                username: session.user.email?.split('@')[0] || "User",
                role: "student",
                email: session.user.email || "",
                id: session.user.id,
              });
              setLoading(false);
            }
          }
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      console.log("[AuthContext] Starting login for:", email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("[AuthContext] Login error:", error);
        throw error;
      }

      console.log("[AuthContext] Login successful, user:", data.user?.email);
      
      // Don't manually set user here - let onAuthStateChange handle it
      // This prevents race conditions and duplicate profile fetches
      
    } catch (error) {
      console.error("[AuthContext] Login failed:", error);
      setLoading(false); // Important: reset loading on error
      throw error;
    }
    // Note: loading will be set to false after onAuthStateChange updates user
  };

  const register = async (
    username: string,
    email: string,
    password: string,
    role: Role
  ) => {
    setLoading(true);
    try {
      // Sign up user
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            role,
          },
        },
      });

      if (error) throw error;

      // Note: User won't be logged in until they verify email
      // The onAuthStateChange listener will handle setting user state if auto-login is enabled
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
    } catch (error) {
      console.error("Password reset error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updatePassword = async (newPassword: string) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;
    } catch (error) {
      console.error("Password update error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    initialized,
    login,
    register,
    logout,
    resetPassword,
    updatePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// Hook to require authentication
export function useRequireAuth() {
  const auth = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (auth.initialized && !auth.user) {
      navigate("/login", { replace: true });
    }
  }, [auth.initialized, auth.user, navigate]);

  return auth;
}
