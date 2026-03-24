"use client";
/**
 * Signup page
 * Allows new users to register an account via Supabase Auth.
 */
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

export default function SignupPage() {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", password: "", full_name: "" });
  const [showPassword, setShowPassword] = useState(false);


  async function handleSignup(e) {
  e.preventDefault();
  setLoading(true);
  setError("");

  try {
    const { data, error: authError } = await supabase.auth.signUp({
  email: form.email,
  password: form.password,
  options: {
    data: {
      full_name: form.full_name,
      role: "client",
    },
  },
});

if (authError) {
  // Known duplicate email case
  if (authError.message.toLowerCase().includes("already")) {
    setError("❌ An account with this email already exists. Please log in.");
    return;
  }

  throw authError;
}

// 🔒 If no user object is returned, signup did NOT succeed
if (!data?.user) {
  setError(
    "❌ This email is already registered. Please check your inbox or log in."
  );
  return;
}


    setTimeout(() => {
      router.push("/auth/login");
    }, 2000);
  } catch (err) {
    setError("❌ Signup error: " + err.message);
  } finally {
    setLoading(false);
  }
}

  return (
    <div className="signup-container">
      <div className="signup-card">
        <div className="card-header">
          <div className="signup-icon">👤</div>
          <h1 className="signup-title">Create Account</h1>
          <p className="signup-subtitle">Sign up for a new client account</p>
        </div>

        <form onSubmit={handleSignup} className="signup-form">
          <div className="input-group">
            <label htmlFor="full_name" className="input-label">
              Full Name
            </label>
            <input
              id="full_name"
              type="text"
              placeholder="Enter your full name"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
              className="form-input"
            />
          </div>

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

          <div className="input-group">
            <label htmlFor="password" className="input-label">
              Password
            </label>

            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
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
          </div>



          {error && (
            <div
              className={`message ${
                error.includes("✅") ? "success" : "error"
              }`}
            >
              <div className="message-icon">
                {error.includes("✅") ? "✅" : "⚠️"}
              </div>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="signup-button">
            {loading ? (
              <>
                <div className="button-spinner"></div>
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <div className="signup-footer">
          <p>
            Already have an account?{" "}
            <a href="/auth/login" className="login-link">
              Sign in here
            </a>
          </p>
        </div>
      </div>

      <style jsx>{`
        .signup-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 1rem;
        }

        .signup-card {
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

        .signup-card::before {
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

        .signup-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
        }

        .signup-title {
          font-size: 2.25rem;
          font-weight: 800;
          color: #2d266c;
          margin: 0 0 0.5rem 0;
          background: linear-gradient(135deg, #2d266c, #1a1a1a);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .signup-subtitle {
          color: #666;
          font-size: 1.125rem;
          margin: 0;
        }

        .signup-form {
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

        .password-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .password-wrapper input {
          width: 100%;
          padding-right: 44px;
        }

        .password-toggle {
          position: absolute;
          right: 12px;
          background: transparent;
          border: none;
          color: var(--brand);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .password-toggle:hover {
          color: var(--accent);
        }



        .message {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-radius: 12px;
          font-weight: 500;
          animation: slideIn 0.3s ease;
        }

        .message.success {
          background: linear-gradient(135deg, #d4edda, #c3e6cb);
          color: #155724;
          border: 1px solid #c3e6cb;
        }

        .message.error {
          background: linear-gradient(135deg, #fef2f2, #fee2e2);
          color: #dc2626;
          border: 1px solid #fecaca;
        }

        .message-icon {
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .signup-button {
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

        .signup-button:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(45, 38, 108, 0.4);
          background: linear-gradient(135deg, #3d35a0, #2d266c);
        }

        .signup-button:active:not(:disabled) {
          transform: translateY(-1px);
        }

        .signup-button:disabled {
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

        .signup-footer {
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 1px solid #e2e8f0;
          text-align: center;
        }

        .signup-footer p {
          color: #666;
          margin: 0;
        }

        .login-link {
          color: #2d266c;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.3s ease;
        }

        .login-link:hover {
          color: #fbd238;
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
          .signup-container {
            padding: 1rem;
          }

          .signup-card {
            padding: 2.5rem 2rem;
            border-radius: 20px;
          }

          .signup-title {
            font-size: 2rem;
          }

          .signup-icon {
            font-size: 2.5rem;
          }
        }

        @media (max-width: 480px) {
          .signup-card {
            padding: 2rem 1.5rem;
            border-radius: 16px;
          }

          .signup-title {
            font-size: 1.75rem;
          }

          .form-input {
            padding: 0.875rem 1rem;
          }

          .signup-button {
            padding: 1rem 1.5rem;
            font-size: 1rem;
          }
        }

        /* Reduced motion for accessibility */
        @media (prefers-reduced-motion: reduce) {
          .form-input,
          .signup-button,
          .login-link {
            transition: none;
          }

          .form-input:focus,
          .signup-button:hover:not(:disabled) {
            transform: none;
          }

          .button-spinner {
            animation: none;
          }

          .message {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
