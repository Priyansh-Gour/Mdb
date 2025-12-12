import { useState, FormEvent } from "react";
import { useNavigate, Link, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Role } from "@/types/auth.types";
import { Eye, EyeOff, Loader2, CheckCircle2, XCircle } from "lucide-react";

export default function Register() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student" as Role,
    acceptTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean }>({
    text: "",
    isError: false,
  });
  const [isSubmitting, setSubmitting] = useState(false);

  const { register: registerUser, user, initialized } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  if (initialized && user) {
    return <Navigate to="/dashboard" replace />;
  }

  // Password strength validation
  const getPasswordStrength = (pwd: string) => {
    if (pwd.length === 0) return { strength: 0, text: "" };
    if (pwd.length < 6) return { strength: 1, text: "Too short" };
    
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    if (/\d/.test(pwd)) strength++;
    if (/[^a-zA-Z\d]/.test(pwd)) strength++;

    if (strength <= 1) return { strength: 2, text: "Weak" };
    if (strength === 2) return { strength: 3, text: "Fair" };
    if (strength === 3) return { strength: 4, text: "Good" };
    return { strength: 5, text: "Strong" };
  };

  const passwordStrength = getPasswordStrength(form.password);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ text: "", isError: false });

    // Validation
    if (form.password !== form.confirmPassword) {
      setMessage({ text: "Passwords do not match.", isError: true });
      setSubmitting(false);
      return;
    }

    if (form.password.length < 6) {
      setMessage({ text: "Password must be at least 6 characters.", isError: true });
      setSubmitting(false);
      return;
    }

    if (!form.acceptTerms) {
      setMessage({ text: "Please accept the terms of service.", isError: true });
      setSubmitting(false);
      return;
    }

    try {
      await registerUser(form.username, form.email, form.password, form.role);
      setMessage({
        text: "Registration successful! Please check your email to verify your account.",
        isError: false,
      });
      setTimeout(() => navigate("/login"), 2500);
    } catch (error: any) {
      let errorMessage = "Registration failed. Please try again.";
      
      if (error.message?.includes("already registered")) {
        errorMessage = "This email is already registered.";
      } else if (error.message?.includes("User already registered")) {
        errorMessage = "This email is already registered.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setMessage({ text: errorMessage, isError: true });
    } finally {
      setSubmitting(false);
    }
  };

  const getStrengthColor = (strength: number) => {
    if (strength <= 2) return "#d32f2f";
    if (strength === 3) return "#f57c00";
    if (strength === 4) return "#fbc02d";
    return "#388e3c";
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
        padding: "2rem 1rem",
      }}
    >
      <div
        style={{
          maxWidth: 500,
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
            marginBottom: "0.5rem",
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
        <p
          style={{
            textAlign: "center",
            marginBottom: "2rem",
            color: "hsl(140 25% 35%)",
            fontSize: "0.9rem",
          }}
        >
          Join MDB Senior Secondary School
        </p>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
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
          <div>
            <div style={{ position: "relative" }}>
              <input
                placeholder="Password (min 6 characters)"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) =>
                  setForm((p) => ({ ...p, password: e.target.value }))
                }
                style={{
                  padding: "1rem",
                  paddingRight: "3rem",
                  borderRadius: 8,
                  border: "2px solid hsl(45 15% 88%)",
                  fontSize: "1rem",
                  transition: "all 0.3s ease",
                  outline: "none",
                  width: "100%",
                }}
                onFocus={(e) => (e.target.style.borderColor = "hsl(140 45% 25%)")}
                onBlur={(e) => (e.target.style.borderColor = "hsl(45 15% 88%)")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "1rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "hsl(140 25% 35%)",
                  padding: "0.25rem",
                }}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
            {form.password && (
              <div style={{ marginTop: "0.5rem" }}>
                <div style={{ display: "flex", gap: "4px", marginBottom: "4px" }}>
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div
                      key={level}
                      style={{
                        flex: 1,
                        height: "4px",
                        borderRadius: "2px",
                        background:
                          level <= passwordStrength.strength
                            ? getStrengthColor(passwordStrength.strength)
                            : "hsl(45 15% 88%)",
                        transition: "all 0.3s ease",
                      }}
                    />
                  ))}
                </div>
                <div
                  style={{
                    fontSize: "0.85rem",
                    color: getStrengthColor(passwordStrength.strength),
                    fontWeight: "500",
                  }}
                >
                  {passwordStrength.text}
                </div>
              </div>
            )}
          </div>
          <div style={{ position: "relative" }}>
            <input
              placeholder="Confirm Password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={form.confirmPassword}
              onChange={(e) =>
                setForm((p) => ({ ...p, confirmPassword: e.target.value }))
              }
              style={{
                padding: "1rem",
                paddingRight: "3rem",
                borderRadius: 8,
                border: `2px solid ${
                  form.confirmPassword &&
                  form.password !== form.confirmPassword
                    ? "#d32f2f"
                    : "hsl(45 15% 88%)"
                }`,
                fontSize: "1rem",
                transition: "all 0.3s ease",
                outline: "none",
                width: "100%",
              }}
              onFocus={(e) => (e.target.style.borderColor = "hsl(140 45% 25%)")}
              onBlur={(e) =>
                (e.target.style.borderColor =
                  form.confirmPassword &&
                  form.password !== form.confirmPassword
                    ? "#d32f2f"
                    : "hsl(45 15% 88%)")
              }
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              style={{
                position: "absolute",
                right: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "hsl(140 25% 35%)",
                padding: "0.25rem",
              }}
            >
              {showConfirmPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
            {form.confirmPassword && (
              <div
                style={{
                  position: "absolute",
                  right: "3rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                }}
              >
                {form.password === form.confirmPassword ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
              </div>
            )}
          </div>
          <select
            value={form.role}
            onChange={(e) => setForm((p) => ({ ...p, role: e.target.value as Role }))}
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
          </select>
          <label
            style={{
              display: "flex",
              alignItems: "start",
              gap: "0.5rem",
              cursor: "pointer",
              fontSize: "0.9rem",
              color: "hsl(140 25% 35%)",
            }}
          >
            <input
              type="checkbox"
              checked={form.acceptTerms}
              onChange={(e) =>
                setForm((p) => ({ ...p, acceptTerms: e.target.checked }))
              }
              style={{
                marginTop: "0.25rem",
                cursor: "pointer",
                width: "18px",
                height: "18px",
              }}
              required
            />
            <span>
              I agree to the{" "}
              <a
                href="/terms"
                style={{
                  color: "hsl(140 45% 25%)",
                  textDecoration: "underline",
                }}
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                style={{
                  color: "hsl(140 45% 25%)",
                  textDecoration: "underline",
                }}
              >
                Privacy Policy
              </a>
            </span>
          </label>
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
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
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
            {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
            {isSubmitting ? "Creating account..." : "Create Account"}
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
              fontSize: "0.95rem",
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
