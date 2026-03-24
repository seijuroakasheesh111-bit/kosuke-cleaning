"use client";
/**
 * Auth login page
 * Allows users to sign in via Supabase and handles redirect after auth.
 */
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";


export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);


  const MAX_ATTEMPTS = 5;
  const COOLDOWN_MINUTES = 5;

  function getRemainingCooldown() {
    const lockUntil = localStorage.getItem("login_lock_until");
    if (!lockUntil) return 0;

    const remaining = Math.ceil(
      (Number(lockUntil) - Date.now()) / 1000
    );
    return remaining > 0 ? remaining : 0;
  }

  useEffect(() => {
  const remaining = getRemainingCooldown();
  if (remaining > 0) {
    setCooldownSeconds(remaining);

    const interval = setInterval(() => {
      const r = getRemainingCooldown();
      setCooldownSeconds(r);
      if (r <= 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }
}, []);

  useEffect(() => {
  if (cooldownSeconds <= 0) return;

  const interval = setInterval(() => {
    const remaining = getRemainingCooldown();
    setCooldownSeconds(remaining);

    if (remaining <= 0) {
      clearInterval(interval);
    }
  }, 1000);

  return () => clearInterval(interval);
}, [cooldownSeconds]);



  async function handleLogin(e) {
  e.preventDefault();
  setError("");

  //  Cooldown active
  if (cooldownSeconds > 0) {
    setError(
      `Too many failed attempts. Please wait ${Math.ceil(
        cooldownSeconds / 60
      )} minute(s).`
    );
    return;
  }

  setLoading(true);

  const attempts = Number(localStorage.getItem("login_attempts") || 0);

  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });

  //  Failed login
  if (authError) {
    const newAttempts = attempts + 1;
    localStorage.setItem("login_attempts", newAttempts);

    //  Lock account
    if (newAttempts >= MAX_ATTEMPTS) {
      const lockUntil =
        Date.now() + COOLDOWN_MINUTES * 60 * 1000;

      localStorage.setItem("login_lock_until", lockUntil);
      setCooldownSeconds(COOLDOWN_MINUTES * 60);

      setError(
        `Too many failed attempts. Login locked for ${COOLDOWN_MINUTES} minutes.`
      );
    } else {
      setError(
        `${authError.message} (${MAX_ATTEMPTS - newAttempts} attempt(s) left)`
      );
    }

    setLoading(false);
    return;
  }

  //  Successful login — reset attempts
  localStorage.removeItem("login_attempts");
  localStorage.removeItem("login_lock_until");

  // Fetch profile
  const userId = authData.user.id;
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  setLoading(false);

  if (profileError || !profile) {
    setError("No profile found for this user.");
    return;
  }

  // Redirect
  switch (profile.role) {
    case "admin":
      window.location.href = "/admin?refresh=1";
      break;
    case "cleaner":
      window.location.href = "/cleaner?refresh=1";
      break;
    default:
      window.location.href = "/client?refresh=1";
  }


  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="card-header">
          <div className="login-icon"></div>
          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">Sign in to your account</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <label htmlFor="email" className="input-label">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="form-input"
            />
          </div>

          <div className="password-field">
  <input
    id="password"
    type={showPassword ? "text" : "password"}
    placeholder="Enter your password"
    value={form.password}
    onChange={(e) => setForm({ ...form, password: e.target.value })}
    required
    className="form-input"
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowPassword((prev) => !prev)}
    aria-label={showPassword ? "Hide password" : "Show password"}
    tabIndex={-1}
  >
    {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
  </button>
</div>

          
          
          
          <div style={{ textAlign: "right" }}>
            <Link
              href="/auth/forgot-password"
              style={{
                fontSize: "0.9rem",
                fontWeight: 600,
                color: "#2d266c",
                textDecoration: "none",
              }}
            >
              Forgot password?
            </Link>
          </div>



          {cooldownSeconds > 0 ? (
            <div className="error-message">
             Too many failed attempts. Try again in {cooldownSeconds}s
            </div>
          ) : (
            error && (
              <div className="error-message">
                <div className="error-icon">⚠️</div>
                {error}
              </div>
            )
          )}

          <button type="submit" disabled={loading || cooldownSeconds > 0} className="login-button">
            {loading ? (
              <>
                <div className="button-spinner"></div>
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
          
        
        </form>
      </div>

      <style jsx>{`
        .login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 1rem;
        }

        .login-card {
          background: white;
          border-radius: 24px;
          padding: 3rem;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
          width: 100%;
          max-width: 450px;
          position: relative;
          overflow: hidden;
          border: 1px solid #f0f0f0;
        }

        .login-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 6px;
          background: linear-gradient(90deg, #2d266c, #fbd238);
        }

        .card-header {
          text-align: center;
          margin-bottom: 2.5rem;
        }
                  .signup-link {
          margin-top: 1.5rem;
          text-align: center;
          font-size: 0.95rem;
          color: #555;
        }

        /* Signup link - stronger specificity to override globals */
        .login-card .signup-link a.signup-cta {
          margin-left: 0.35rem;
          color: #2d266c !important;
          font-weight: 700;
          text-decoration: none !important;
          position: relative;
          display: inline-block;
        }

        /* animated underline implemented via inner span to avoid pseudo-element clipping */
        .login-card .signup-link a.signup-cta .signup-text {
          position: relative;
          display: inline-block;
          margin-left: 0.35rem;
          color: #2d266c !important;
          font-weight: 700;
          text-decoration: none !important;
        }

        .login-card .signup-link a.signup-cta .signup-underline {
          position: absolute;
          left: 0;
          bottom: -2px;
          width: 0%;
          height: 2px;
          background: currentColor;
          transition: width 0.25s ease;
          display: block;
        }

        .login-card .signup-link a.signup-cta:hover .signup-underline {
          width: 100%;
        }


        /* Dark mode */
        :root[data-theme="dark"] .signup-link {
          color: #9ca3af;
        }

        :root[data-theme="dark"] .signup-link a {
          color: #fbd238;
        }


        .login-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
        }

        .login-title {
          font-size: 2.25rem;
          font-weight: 800;
          color: #2d266c;
          margin: 0 0 0.5rem 0;
          background: linear-gradient(135deg, #2d266c, #1a1a1a);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .login-subtitle {
          color: #666;
          font-size: 1.125rem;
          margin: 0;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .input-group {
          display: flex;
          flex-direction: column;
        }

        .input-label {
          font-weight: 600;
          color: var(--label-color);
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .form-input {
          padding: 1rem 1.25rem;
          border: 2px solid var(--border-color);
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.3s ease;
          background: var(--input-bg);
          color: var(--input-text);
          font-family: inherit;
        }

        .form-input:focus {
          outline: none;
          border-color: var(--accent);
          background: var(--input-bg);
          box-shadow: 0 0 0 3px rgba(45, 38, 108, 0.1);
          transform: translateY(-1px);
        }

        .form-input::placeholder {
          color: var(--input-placeholder);
        }

        .error-message {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: linear-gradient(135deg, #fef2f2, #fee2e2);
          color: #dc2626;
          padding: 1rem 1.25rem;
          border-radius: 12px;
          border: 1px solid #fecaca;
          font-weight: 500;
          animation: slideIn 0.3s ease;
        }

        .error-icon {
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .login-button {
          background: linear-gradient(135deg, #2d266c, #3d35a0);
          color: white;
          border: none;
          padding: 1.125rem 2rem;
          border-radius: 12px;
          font-size: 1.125rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          box-shadow: 0 4px 15px rgba(45, 38, 108, 0.3);
          position: relative;
          overflow: hidden;
        }

        .login-button:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(45, 38, 108, 0.4);
          background: linear-gradient(135deg, #3d35a0, #2d266c);
        }

        .login-button:active:not(:disabled) {
          transform: translateY(-1px);
        }

        .login-button:disabled {
          opacity: 0.8;
          cursor: not-allowed;
          transform: none;
        }

        .button-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid transparent;
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .login-container {
            padding: 1rem;
          }

          .login-card {
            padding: 2.5rem 2rem;
            border-radius: 20px;
          }

          .login-title {
            font-size: 2rem;
          }

          .login-icon {
            font-size: 2.5rem;
          }
        }

        @media (max-width: 480px) {
          .login-card {
            padding: 2rem 1.5rem;
            border-radius: 16px;
          }

          .login-title {
            font-size: 1.75rem;
          }

          .form-input {
            padding: 0.875rem 1rem;
          }

          .login-button {
            padding: 1rem 1.5rem;
            font-size: 1rem;
          }
        }

        /* Reduced motion for accessibility */
        @media (prefers-reduced-motion: reduce) {
          .form-input,
          .login-button {
            transition: none;
          }

          .form-input:focus,
          .login-button:hover:not(:disabled) {
            transform: none;
          }

          .button-spinner {
            animation: none;
          }

          .error-message {
            animation: none;
          }
        }
          /* Wrapper must NOT grow */
.password-field {
  position: relative;
  width: 100%;
  box-sizing: border-box;
}

/* Input stays identical to email input */
.password-field .form-input {
  width: 100%;
  box-sizing: border-box;
  padding-right: 3rem; /* space for eye icon */
}

/* Eye icon is INSIDE input bounds */
.password-toggle {
  position: absolute;
  top: 50%;
  right: 1rem;
  transform: translateY(-50%);
  background: none;
  border: none;
  padding: 0;
  margin: 0;
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Hover + dark mode */
.password-toggle:hover {
  color: #2d266c;
}

:root[data-theme="dark"] .password-toggle {
  color: #9ca3af;
}

:root[data-theme="dark"] .password-toggle:hover {
  color: #fbd238;
}

      `}</style>
    </div>
  );
}
