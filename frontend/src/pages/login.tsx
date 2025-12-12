import { useState, FormEvent } from "react";
import { useNavigate, Link, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [message, setMessage] = useState<{ text: string; isError: boolean }>({
    text: "",
    isError: false,
  });
  const [isSubmitting, setSubmitting] = useState(false);
  
  const { login, resetPassword, user, initialized } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  if (initialized && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ text: "", isError: false });

    try {
      await login(email, password);
      setMessage({ text: "Login successful!", isError: false });
      setTimeout(() => navigate("/dashboard"), 500);
    } catch (error: any) {
      let errorMessage = "Login failed. Please try again.";
      
      if (error.message?.includes("Invalid login credentials")) {
        errorMessage = "Invalid email or password.";
      } else if (error.message?.includes("Email not confirmed")) {
        errorMessage = "Please verify your email before logging in.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setMessage({ text: errorMessage, isError: true });
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ text: "", isError: false });

    try {
      await resetPassword(resetEmail);
      setMessage({
        text: "Password reset link sent! Check your email.",
        isError: false,
      });
      setTimeout(() => {
        setShowForgotPassword(false);
        setResetEmail("");
      }, 2000);
    } catch (error: any) {
      setMessage({
        text: error.message || "Failed to send reset email.",
        isError: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (showForgotPassword) {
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
              marginBottom: "1rem",
              fontSize: "2rem",
              fontWeight: "700",
              background:
                "linear-gradient(135deg, hsl(140 45% 25%), hsl(30 25% 35%))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Reset Password
          </h2>
          <p
            style={{
              textAlign: "center",
              marginBottom: "2rem",
              color: "hsl(140 25% 35%)",
              fontSize: "0.95rem",
            }}
          >
            Enter your email to receive a password reset link
          </p>
          <form onSubmit={handleForgotPassword} style={{ display: "grid", gap: 16 }}>
            <input
              placeholder="Email"
              type="email"
              autoComplete="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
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
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
              }}
            >
              {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
              {isSubmitting ? "Sending..." : "Send Reset Link"}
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
          <button
            onClick={() => {
              setShowForgotPassword(false);
              setMessage({ text: "", isError: false });
            }}
            style={{
              marginTop: 20,
              background: "none",
              border: "none",
              color: "hsl(140 45% 25%)",
              fontWeight: "600",
              cursor: "pointer",
              fontSize: "0.95rem",
              width: "100%",
              textAlign: "center",
            }}
          >
            ← Back to Login
          </button>
        </div>
      </div>
    );
  }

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
        <form onSubmit={handleLogin} style={{ display: "grid", gap: 16 }}>
          <input
            placeholder="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
          <div style={{ position: "relative" }}>
            <input
              placeholder="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 16,
            fontSize: "0.9rem",
          }}
        >
          <button
            type="button"
            onClick={() => setShowForgotPassword(true)}
            style={{
              background: "none",
              border: "none",
              color: "hsl(140 45% 25%)",
              fontWeight: "600",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Forgot password?
          </button>
        </div>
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
