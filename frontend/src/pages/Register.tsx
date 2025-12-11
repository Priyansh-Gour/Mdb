import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "student",
  });
  const [message, setMessage] = useState<{ text: string; isError: boolean }>({
    text: "",
    isError: false,
  });
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", isError: false });
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { username: form.username, role: form.role } },
    });
    if (error) {
      setMessage({ text: error.message, isError: true });
      setLoading(false);
      return;
    }
    setMessage({
      text: "Registered! Please verify your email.",
      isError: false,
    });
    setTimeout(() => nav("/login"), 1200);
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
          Create Account
        </h2>
        <form onSubmit={onSubmit} style={{ display: "grid", gap: 16 }}>
          <input
            placeholder="Username"
            autoComplete="username"
            required
            minLength={3}
            value={form.username}
            onChange={(e) =>
              setForm((p) => ({ ...p, username: e.target.value }))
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
            placeholder="Password (min 6)"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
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
          <select
            value={form.role}
            onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            style={{
              padding: "1rem",
              borderRadius: 8,
              border: "2px solid hsl(45 15% 88%)",
              fontSize: "1rem",
              transition: "all 0.3s ease",
              outline: "none",
              background: "white",
              cursor: "pointer",
            }}
            onFocus={(e) => (e.target.style.borderColor = "hsl(140 45% 25%)")}
            onBlur={(e) => (e.target.style.borderColor = "hsl(45 15% 88%)")}
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </select>
          <button
            disabled={loading}
            style={{
              padding: "1rem",
              background: loading
                ? "hsl(140 25% 45%)"
                : "linear-gradient(135deg, hsl(140 45% 25%), hsl(120 35% 35%))",
              color: "#fff",
              border: 0,
              borderRadius: 8,
              fontSize: "1.1rem",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.3s ease",
              boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.3)";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.2)";
            }}
          >
            {loading ? "Registering..." : "Register"}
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
          Already have an account?{" "}
          <Link
            to="/login"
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
            Login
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
