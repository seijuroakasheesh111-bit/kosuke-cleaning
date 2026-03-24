"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { Eye, EyeOff } from "lucide-react";
import ConfirmModal from "@/app/components/ConfirmModal";

export default function ChangePasswordForm() {
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [showModal, setShowModal] = useState(false);

  /* ---------- VALIDATE FIRST ---------- */
  function handleChangePassword(e) {
    e.preventDefault();
    setMessage("");

    if (password.length < 6) {
      setMessage("❌ Password must be at least 6 characters.");
      return;
    }

    if (password !== confirm) {
      setMessage("❌ Passwords do not match.");
      return;
    }

    setShowModal(true);
  }

  /* ---------- CONFIRMED UPDATE ---------- */
  async function updatePassword() {
    setShowModal(false);
    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setMessage("❌ " + error.message);
    } else {
      setMessage("✅ Password updated successfully.");
      setPassword("");
      setConfirm("");
    }

    setLoading(false);
  }

  return (
    <>
      <form onSubmit={handleChangePassword} className="change-password-card">
        <h3>Change Password</h3>

        {/* PASSWORD */}
        <div className="input-wrapper">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="button"
            className="toggle"
            onClick={() => setShowPassword((v) => !v)}
            aria-label="Toggle password visibility"
          >
            {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        </div>

        {/* CONFIRM PASSWORD */}
        <div className="input-wrapper">
          <input
            type={showConfirm ? "text" : "password"}
            placeholder="Confirm new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />

          <button
            type="button"
            className="toggle"
            onClick={() => setShowConfirm((v) => !v)}
            aria-label="Toggle password visibility"
          >
            {showConfirm ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        </div>

        {/* VALIDATION MESSAGE */}
        {message && (
          <p className={`message ${message.includes("✅") ? "success" : "error"}`}>
            {message}
          </p>
        )}

        {/* SUBMIT */}
        <button type="submit" disabled={loading}>
          {loading ? "Updating..." : "Update Password"}
        </button>

        <style jsx>{`
  .change-password-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    text-align: center;
  }

  h3 {
    margin: 0 0 0.75rem 0;
    color: var(--brand);
    font-size: 1.25rem;
  }

  .input-wrapper {
    position: relative;
    width: 320px;
    margin: 0 auto;
  }

  input {
    width: 100%;
    padding: 0.75rem 2.75rem 0.75rem 0.75rem;
    border-radius: 10px;
    border: 1px solid var(--border-color);
    font-size: 0.95rem;
    background: var(--input-bg);
    color: var(--input-text);
    box-sizing: border-box;
  }

  input:focus {
    outline: none;
    border-color: var(--accent);
    box-shadow: 0 0 0 2px rgba(45, 38, 108, 0.15);
  }

  .toggle {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    background: transparent;
    border: none;
    cursor: pointer;
    color: var(--brand);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .toggle:hover {
    color: var(--accent);
  }

  button[type="submit"] {
    width: 320px;
    margin: 0 auto;
    background: var(--brand);
    color: var(--text-on-brand);
    border: none;
    padding: 0.75rem;
    border-radius: 10px;
    font-weight: 700;
    cursor: pointer;
  }

  button[type="submit"]:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .message {
    width: 320px;
    margin: 0 auto;
    font-size: 0.9rem;
    font-weight: 600;
    padding: 0.5rem 0.75rem;
    border-radius: 8px;
  }

  .message.success {
    background: #dcfce7;
    color: #166534;
  }

  .message.error {
    background: #fee2e2;
    color: #991b1b;
  }

  /* Responsive */
  @media (max-width: 420px) {
    .input-wrapper,
    button[type="submit"],
    .message {
      width: 100%;
    }
  }
`}</style>
      </form>

      {/* MODAL */}
      <ConfirmModal
        open={showModal}
        title="Confirm Password Change"
        message="Are you sure you want to change your password?"
        confirmText="Yes, update"
        onConfirm={updatePassword}
        onCancel={() => setShowModal(false)}
        danger
      />
    </>
  );
}
