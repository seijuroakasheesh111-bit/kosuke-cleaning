"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";


export default function ResetPasswordPage() {
  const supabase = createClient();
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);


  const MAX_PASSWORD_LENGTH = 20;

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error || !data.session) {
        setError("Invalid or expired reset link.");
      } else {
        setReady(true);
      }
    });
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password.length > MAX_PASSWORD_LENGTH) {
      setError("Password must not exceed 20 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({ password });

    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
      setTimeout(async () => {
        await supabase.auth.signOut();
        router.push("/auth/login");
      }, 1500);
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="card-header">
          <h1 className="login-title">Set New Password</h1>
          <p className="login-subtitle">
            Choose a strong password to secure your account
          </p>
        </div>

        {!ready && !error && (
          <div className="success-message">
            Preparing password reset…
          </div>
        )}

        {error && (
          <>
            <div className="error-message">
              <div className="error-icon">⚠️</div>
              {error}
            </div>
            <div className="signup-link">
              <Link href="/auth/login">← Back to login</Link>
            </div>
          </>
        )}

        {ready && !success && !error && (
          <form onSubmit={handleSubmit} className="login-form">
            {/* New Password */}
            <div className="input-group">
  <label className="input-label">New Password</label>

  <div className="password-field">
    <input
      type={showPassword ? "text" : "password"}
      className="form-input"
      value={password}
      maxLength={MAX_PASSWORD_LENGTH}
      onChange={(e) => setPassword(e.target.value)}
      required
    />

    <button
      type="button"
      className="password-toggle"
      onClick={() => setShowPassword((p) => !p)}
    >
      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  </div>

  <div className="password-meta">
    <span>
      {password.length} / {MAX_PASSWORD_LENGTH} characters
    </span>

    {password.length === MAX_PASSWORD_LENGTH && (
      <span className="password-warning">
        Maximum password length reached
      </span>
    )}
  </div>
</div>


            {/* Confirm Password */}
            <div className="input-group">
  <label className="input-label">Confirm Password</label>

  <div className="password-field">
    <input
      type={showConfirm ? "text" : "password"}
      className="form-input"
      value={confirmPassword}
      maxLength={MAX_PASSWORD_LENGTH}
      onChange={(e) => setConfirmPassword(e.target.value)}
      required
    />

    <button
      type="button"
      className="password-toggle"
      onClick={() => setShowConfirm((p) => !p)}
    >
      {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  </div>
</div>


            <button disabled={loading} className="login-button">
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}

        {success && (
          <div className="success-message">
            Password updated successfully 🎉
            <br />
            Redirecting to login…
          </div>
        )}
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
          background: var(--bg-secondary);
          border-radius: 24px;
          padding: 3rem;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08);
          width: 100%;
          max-width: 450px;
          position: relative;
          overflow: hidden;
          border: 1px solid var(--border-color);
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

        .login-title {
          font-size: 2.25rem;
          font-weight: 800;
          background: linear-gradient(135deg, #2d266c, #1a1a1a);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .login-subtitle {
          color: var(--text-secondary);
          font-size: 1.125rem;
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
          background: var(--input-bg);
          color: var(--input-text);
          transition: all 0.3s ease;
        }

        .form-input:focus {
          outline: none;
          border-color: var(--accent);
          background: var(--input-bg);
          box-shadow: 0 0 0 3px rgba(45, 38, 108, 0.08);
        }

        .password-meta {
          display: flex;
          justify-content: space-between;
          margin-top: 0.4rem;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .password-warning {
          color: #dc2626;
          font-weight: 600;
        }

        .error-message {
          display: flex;
          gap: 0.75rem;
          background: linear-gradient(135deg, #fef2f2, #fee2e2);
          color: #dc2626;
          padding: 1rem 1.25rem;
          border-radius: 12px;
          border: 1px solid #fecaca;
        }

        .success-message {
          background: linear-gradient(135deg, #ecfdf5, #d1fae5);
          border: 1px solid #a7f3d0;
          color: #047857;
          padding: 1.5rem;
          border-radius: 12px;
          text-align: center;
        }

        .login-button {
          background: linear-gradient(135deg, #2d266c, #3d35a0);
          color: white;
          padding: 1.125rem 2rem;
          border-radius: 12px;
          font-weight: 700;
          box-shadow: 0 4px 15px rgba(45, 38, 108, 0.3);
        }
          .password-field {
  position: relative;
  width: 100%;
}

.password-field .form-input {
  width: 100%;
  padding-right: 3rem;
  box-sizing: border-box;
}

.password-toggle {
  position: absolute;
  top: 50%;
  right: 1rem;
  transform: translateY(-50%);
  border: none;
  background: none;
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
}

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
