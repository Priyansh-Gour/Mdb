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
        maxWidth: 400,
        margin: "2rem auto",
        padding: "2rem",
        borderRadius: 8,
        background: "#fff",
        boxShadow: "0 0 10px rgba(0,0,0,.1)",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>Login</h2>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <input
          placeholder="Email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
        />
        <input
          placeholder="Password"
          type="password"
          required
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
        />
        <button
          disabled={isSubmitting}
          style={{
            padding: ".75rem",
            background: "#4CAF50",
            color: "#fff",
            border: 0,
            borderRadius: 4,
          }}
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>
      {message.text && (
        <p
          style={{
            color: message.isError ? "#d32f2f" : "#2e7d32",
            marginTop: 12,
            textAlign: "center",
          }}
        >
          {message.text}
        </p>
      )}
      <p style={{ textAlign: "center", marginTop: 12 }}>
        Don’t have an account?{" "}
        <Link to="/register" style={{ color: "#1976d2" }}>
          Register
        </Link>
      </p>
    </div>
  );
}
