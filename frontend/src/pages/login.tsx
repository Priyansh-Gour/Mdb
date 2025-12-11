import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useNavigate, Link } from "react-router-dom";

type Role = "student" | "teacher" | "admin";
type User = { loggedIn: boolean; username: string; role: Role };

export default function Login({ setUser }: { setUser: (u: User) => void }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState<{ text: string; isError: boolean }>({
    text: "",
    isError: false,
  });
  const [isSubmitting, setSubmitting] = useState(false);
  const nav = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ text: "", isError: false });

    const { data, error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });

    if (error) {
      setMessage({ text: error.message, isError: true });
      setSubmitting(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user?.id)
      .single();

    const payload: User = {
      loggedIn: true,
      username: profile?.username || "",
      role: (profile?.role || "student") as Role,
    };
    localStorage.setItem("username", payload.username);
    localStorage.setItem("role", payload.role);
    setUser(payload);

    setMessage({ text: "Login successful!", isError: false });
    setTimeout(() => nav("/dashboard"), 800);
    setSubmitting(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(135deg, hsl(140 45% 25%), hsl(30 25% 35%))",
        padding: "1rem",
      }}
    >
      <div
        style={{
          maxWidth: 450,
          width: "100%",
          padding: "2.5rem",
          borderRadius: 16,
          background: "rgba(255, 255, 255, 0.95)",
          boxShadow: "0 15px 35px rgba(0,0,0,0.2)",
          backdropFilter: "blur(10px)",
          animation: "fadeIn 0.5s ease-in-out",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            marginBottom: "2rem",
            fontSize: "2rem",
            fontWeight: "700",
            background:
              "linear-gradient(135deg, hsl(140 45% 25%), hsl(30 25% 35%))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Welcome Back
        </h2>
        <form onSubmit={onSubmit} style={{ display: "grid", gap: 16 }}>
          <input
            placeholder="Email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            style={{
              padding: "1rem",
              borderRadius: 8,
              border: "2px solid hsl(45 15% 88%)",
              fontSize: "1rem",
              transition: "all 0.3s ease",
              outline: "none",
            }}
            onFocus={(e) => (e.target.style.borderColor = "hsl(140 45% 25%)")}
            onBlur={(e) => (e.target.style.borderColor = "hsl(45 15% 88%)")}
          />
          <input
            placeholder="Password"
            type="password"
            autoComplete="current-password"
            required
            value={form.password}
            onChange={(e) =>
              setForm((p) => ({ ...p, password: e.target.value }))
            }
            style={{
              padding: "1rem",
              borderRadius: 8,
              border: "2px solid hsl(45 15% 88%)",
              fontSize: "1rem",
              transition: "all 0.3s ease",
              outline: "none",
            }}
            onFocus={(e) => (e.target.style.borderColor = "hsl(140 45% 25%)")}
            onBlur={(e) => (e.target.style.borderColor = "hsl(45 15% 88%)")}
          />
          <button
            disabled={isSubmitting}
            style={{
              padding: "1rem",
              background: isSubmitting
                ? "hsl(140 25% 45%)"
                : "linear-gradient(135deg, hsl(140 45% 25%), hsl(120 35% 35%))",
              color: "#fff",
              border: 0,
              borderRadius: 8,
              fontSize: "1.1rem",
              fontWeight: "600",
              cursor: isSubmitting ? "not-allowed" : "pointer",
              transition: "all 0.3s ease",
              boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
            }}
            onMouseEnter={(e) => {
              if (!isSubmitting) {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.3)";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.2)";
            }}
          >
            {isSubmitting ? "Logging in..." : "Login"}
          </button>
        </form>
        {message.text && (
          <p
            style={{
              color: message.isError ? "#d32f2f" : "#2e7d32",
              marginTop: 16,
              textAlign: "center",
              fontWeight: "500",
              animation: "slideIn 0.3s ease-in-out",
            }}
          >
            {message.text}
          </p>
        )}
        <p
          style={{
            textAlign: "center",
            marginTop: 20,
            fontSize: "0.95rem",
            color: "hsl(140 25% 35%)",
          }}
        >
          Don't have an account?{" "}
          <Link
            to="/register"
            style={{
              color: "hsl(140 45% 25%)",
              fontWeight: "600",
              textDecoration: "none",
              transition: "color 0.3s ease",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "hsl(120 35% 35%)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "hsl(140 45% 25%)")
            }
          >
            Register
          </Link>
        </p>
      </div>
      <style>
        {`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(-20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateX(-10px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
        `}
      </style>
    </div>
  );
}
