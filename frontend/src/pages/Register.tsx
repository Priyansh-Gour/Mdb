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
        maxWidth: 400,
        margin: "2rem auto",
        padding: "2rem",
        borderRadius: 8,
        background: "#fff",
        boxShadow: "0 0 10px rgba(0,0,0,.1)",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>Register</h2>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <input
          placeholder="Username"
          required
          minLength={3}
          value={form.username}
          onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
        />
        <input
          placeholder="Email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
        />
        <input
          placeholder="Password (min 6)"
          type="password"
          required
          minLength={6}
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
        />
        <select
          value={form.role}
          onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
        >
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>
        <button
          disabled={loading}
          style={{
            padding: ".75rem",
            background: "#4CAF50",
            color: "#fff",
            border: 0,
            borderRadius: 4,
          }}
        >
          {loading ? "Registering..." : "Register"}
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
        Already have an account?{" "}
        <Link to="/login" style={{ color: "#1976d2" }}>
          Login
        </Link>
      </p>
    </div>
  );
}
