"use client";
/**
 * Profile page
 * Displays logged-in user details.
 */
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import ConfirmModal from "@/app/components/ConfirmModal";


export default function ProfilePage() {
  const supabase = createClient();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);


  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        window.location.href = "/auth/login";
        return;
      }

      setUser(user);

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("full_name, role, created_at")
        .eq("id", user.id)
        .single();

      if (!profileError) {
        setProfile(profile);
      }

      setLoading(false);
    }

    loadProfile();
  }, []);

  function handleLogout() {
  setConfirmOpen(true);
}

  async function confirmLogout() {
    setConfirmOpen(false);
    await supabase.auth.signOut();
    window.location.replace("/auth/login");
  }


  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        Loading profile...
        <style jsx>{`
          .loading {
            text-align: center;
            padding: 4rem;
            color: #666;
          }
          .spinner {
            width: 40px;
            height: 40px;
            border: 4px solid #eee;
            border-top: 4px solid #2d266c;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 1rem;
          }
          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <div className="avatar">
            {profile?.full_name?.[0]?.toUpperCase() || "👤"}
          </div>
          <h1>{profile?.full_name || "User Profile"}</h1>
          <p className="role">{profile?.role?.toUpperCase()}</p>
        </div>

        <div className="profile-details">
          <div className="detail">
            <span>Email</span>
            <p>{user.email}</p>
          </div>

          <div className="detail">
            <span>Account Created</span>
            <p>
              {profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString()
                : "—"}
            </p>
          </div>
        </div>

        <div className="actions">
          <button className="logout" onClick={handleLogout}>
            Sign Out
          </button>
          <ConfirmModal
            open={confirmOpen}
            title="Confirm Logout"
            message="Are you sure you want to sign out?"
            confirmText="Logout"
            danger
            onConfirm={confirmLogout}
            onCancel={() => setConfirmOpen(false)}
          />

        </div>
      </div>

      <style jsx>{`
        .profile-container {
          max-width: 500px;
          margin: 0 auto;
          padding: 2rem 1rem;
        }

        .profile-card {
          background: var(--bg-secondary);
          border-radius: 24px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.08);
          overflow: hidden;
          border: 1px solid var(--border-color);
        }

        .profile-header {
          text-align: center;
          padding: 2.5rem 2rem;
          background: linear-gradient(135deg, #2d266c, #1a1a1a);
          color: white;
        }

        .avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: var(--accent);
          color: var(--text-on-accent);
          font-size: 2.5rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1rem;
        }

        .profile-header h1 {
          margin: 0;
          font-size: 1.75rem;
          font-weight: 800;
        }

        .role {
          margin-top: 0.25rem;
          font-size: 0.85rem;
          letter-spacing: 1px;
          opacity: 0.9;
        }

        .profile-details {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .detail span {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .detail p {
          margin: 0.25rem 0 0;
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .actions {
          padding: 1.75rem 2rem;
          border-top: 1px solid #eee;
          text-align: center;
        }

        .logout {
          background: #4c22ae;
          color: white;
          border: none;
          padding: 0.75rem 1.75rem;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .logout:hover {
          opacity: 0.9;
        }
      `}</style>
    </div>
  );
}
