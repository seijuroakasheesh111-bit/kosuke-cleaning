"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import ChangePasswordForm from "../components/ChangePasswordForm";

export default function SettingsPage() {
  const supabase = createClient();

  const [theme, setTheme] = useState("light");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTheme() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("theme")
        .eq("id", user.id)
        .single();

      const resolvedTheme =
        profile?.theme ||
        localStorage.getItem("theme") ||
        "light";

      applyTheme(resolvedTheme);
      setTheme(resolvedTheme);
      setLoading(false);
    }

    loadTheme();
  }, []);

  async function applyTheme(nextTheme) {
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    await supabase
      .from("profiles")
      .update({ theme: nextTheme })
      .eq("id", user.id);
  }

  function handleToggle() {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    applyTheme(nextTheme);
  }

  if (loading) {
    return <p style={{ padding: "2rem" }}>Loading settings...</p>;
  }

  return (
    <div className="settings-container">
  <h1 className="settings-title">Settings</h1>

  {/* Appearance */}
  <div className="settings-card">
    <div className="setting-row">
      <div>
        <h3>Theme</h3>
        <p>Choose between light and dark mode</p>
      </div>

      <button onClick={handleToggle} className="theme-toggle">
        {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
      </button>
    </div>
  </div>

  {/* Security */}
  <div className="settings-card">
    <ChangePasswordForm />
  </div>

      <style jsx>{`
  .settings-container {
    max-width: 700px;
    margin: 0 auto;
    padding: 2rem 1rem;
  }

  .settings-title {
    font-size: 2rem;
    font-weight: 800;
    color: var(--brand);
    margin-bottom: 2rem;
  }

  .settings-card {
    background: var(--bg-secondary);
    border: 2px solid var(--border-color);
    border-radius: 16px;
    padding: 2rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    margin-bottom: 1.5rem;

    /* center contents */
    display: flex;
    justify-content: center;
  }


  .setting-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
  }

  .theme-toggle {
    background: var(--brand);
    color: var(--text-on-brand);
    border: none;
    padding: 0.75rem 1.25rem;
    border-radius: 10px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
  }
`}</style>

    </div>
  );
}
