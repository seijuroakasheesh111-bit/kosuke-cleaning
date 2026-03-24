"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import ConfirmModal from "@/app/components/ConfirmModal";

import {
  Info,
  LayoutDashboard,
  ClipboardList,
  Settings as SettingsIcon,
  LogOut,
  User,
} from "lucide-react";

export default function Sidebar() {
  const supabase = createClient();
  const pathname = usePathname();

  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [user, setUser] = useState(null);


  function handleLogout(e) {
    e.preventDefault();
    setConfirmOpen(true);
  }

  async function confirmLogout() {
  setConfirmOpen(false);

  await supabase.auth.signOut();

  // Reset sidebar state AFTER logout is confirmed
  document.body.classList.remove("sidenav-open");
  document.body.classList.add("sidenav-hidden");

  localStorage.clear();
  window.location.href = "/auth/login";
}


  useEffect(() => {
    async function fetchRole() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setUser(null);
        setRole(null);
        setLoading(false);
        return;
      }

      setUser(user);

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      setRole(profile?.role);
      setLoading(false);
    }

    fetchRole();
  }, []);

  if (loading) {
    return (
      <div className="sidenav">
        <p style={{ padding: "1rem", opacity: 0.6 }}>Loading...</p>
      </div>
    );
  }

  const dashboardPath =
    role === "admin"
      ? "/admin"
      : role === "cleaner"
      ? "/cleaner"
      : role === "client"
      ? "/client"
      : "/auth/login";

  const ordersPath =
    role === "admin"
      ? "/admin/orders"
      : role === "cleaner"
      ? "/cleaner/my-orders"
      : role === "client"
      ? "/client/my-orders"
      : "/auth/login";

  return (
    <div className="sidenav">

      <SidebarLink
        href={dashboardPath}
        icon={<LayoutDashboard size={22} />}
        label="Dashboard"
        active={role && pathname === dashboardPath}
      />

      <SidebarLink
        href={ordersPath}
        icon={<ClipboardList size={22} />}
        label="Orders"
        active={role && pathname.startsWith(ordersPath)}
      />
      <SidebarLink
        href="/about"
        icon={<Info size={22} />}
        label="About"
        active={pathname.startsWith("/about")}
      />

      {/* <SidebarLink
        href="/profile"
        icon={<User size={22} />}
        label="Profile"
        active={pathname.startsWith("/profile")}
      /> */}
      

      <SidebarLink
        href="/settings"
        icon={<SettingsIcon size={22} />}
        label="Settings"
        active={pathname.startsWith("/settings")}
      />

      {user && (
        <SidebarLink
          href="#"
          icon={<LogOut size={22} />}
          label="Logout"
          onClick={handleLogout}
        />
      )}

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
  );
}

/* -----------------------------
   Sidebar Link
-------------------------------- */
function SidebarLink({ href, icon, label, active, onClick }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`sidebar-link ${active ? "active" : ""}`}
    >
      <div className="icon">{icon}</div>
      <span className="label">{label}</span>

      <style jsx>{`
      .sidebar-link {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 0.9rem 1.25rem;
        font-size: 1.1rem;
        font-weight: 600;
        border-radius: 10px;
        color: var(--text-primary);
        transition: background 150ms ease, color 150ms ease;
      }

      .sidebar-link:hover {
        background: var(--bg-tertiary);
        color: var(--text-primary);
      }

      /* ACTIVE */
      .sidebar-link.active {
        background: var(--brand);
        color: var(--text-on-brand);
      }

      .icon {
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: inherit;
      }

      .label {
        flex: 1;
      }
    `}</style>

    </Link>
  );
}
