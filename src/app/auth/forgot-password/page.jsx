"use client";
/**
 * Forgot Password page
 * Sends password reset email via Supabase Auth
 */
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
  e.preventDefault();
  setLoading(true);
  setError("");

  const res = await fetch("/api/auth/check-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  const { exists } = await res.json();

  if (!exists) {
    setError("Email is not registered.");
    setLoading(false);
    return;
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset-password`,
  });

  setLoading(false);

  if (error) setError(error.message);
  else setSent(true);
}

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="card-header">
          <h1 className="login-title">Forgot Password</h1>
          <p className="login-subtitle">
            Enter your email and we’ll send you a reset link
          </p>
        </div>

        {sent ? (
          <div className="success-message">
            <div className="success-icon">✅</div>
            <p>Check your inbox for the password reset link.</p>

            <div className="signup-link">
              <Link href="/auth/login">← Back to login</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label htmlFor="email" className="input-label">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="form-input"
              />
            </div>

            {error && (
              <div className="error-message">
                <div className="error-icon"></div>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="login-button">
              {loading ? (
                <>
                  <div className="button-spinner"></div>
                  Sending link...
                </>
              ) : (
                "Send Reset Link"
              )}
            </button>

            <div className="signup-link">
              <Link href="/auth/login">← Back to login</Link>
            </div>
          </form>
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

        .success-message {
          background: linear-gradient(135deg, #ecfdf5, #d1fae5);
          border: 1px solid #a7f3d0;
          color: #047857;
          padding: 1.5rem;
          border-radius: 12px;
          text-align: center;
          animation: slideIn 0.3s ease;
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
        }

        .login-button:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(45, 38, 108, 0.4);
        }

        .signup-link {
          margin-top: 1.5rem;
          text-align: center;
          font-size: 0.95rem;
          color: #555;
        }

        .signup-link a {
          color: #2d266c;
          font-weight: 700;
          text-decoration: none;
        }

        .signup-link a:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}
