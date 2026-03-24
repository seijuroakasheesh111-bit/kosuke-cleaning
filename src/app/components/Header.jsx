"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";
import { User } from "lucide-react";

export default function Header() {
  const supabase = createClient();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isAuthRoute = pathname.startsWith("/auth");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  const isPublicRoute =
  pathname === "/" ||
  pathname.startsWith("/services") ||
  pathname.startsWith("/track") ||
  pathname.startsWith("/auth");

  // Prevents premature redirect/link issues
  const [dashboardPath, setDashboardPath] = useState("/auth/login");
  const [roleLoaded, setRoleLoaded] = useState(false);

  useEffect(() => {
  async function syncLayout() {
    const {
  data: { user: authUser },
} = await supabase.auth.getUser();

setUser(authUser);

    const isPublicRoute =
      pathname === "/" ||
      pathname.startsWith("/services") ||
      pathname.startsWith("/track");

    // Always reset both classes first
    document.body.classList.remove("sidenav-open");
    document.body.classList.remove("sidenav-hidden");

    if (!user || isPublicRoute || isAuthRoute) {
      // Force sidebar hidden on public or logged-out
      document.body.classList.add("sidenav-hidden");
      setToggled(true);
      setDashboardPath("/auth/login");
      setRoleLoaded(true);
      return;
    }

    // Logged in → get role
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile) {
      document.body.classList.add("sidenav-hidden");
      setToggled(true);
      setDashboardPath("/auth/login");
      setRoleLoaded(true);
      return;
    }

    if (profile.role === "client") setDashboardPath("/client");
    else if (profile.role === "cleaner") setDashboardPath("/cleaner");
    else if (profile.role === "admin") setDashboardPath("/admin");
    else setDashboardPath("/auth/login");

    // Dashboard routes → sidebar visible
    setToggled(false);
    setRoleLoaded(true);
  }

  syncLayout();
}, [pathname]);

  // Hamburger toggle
  const [toggled, setToggled] = useState(false);

  useEffect(() => {
    setToggled(
      document.body.classList.contains("sidenav-hidden") ||
      document.body.classList.contains("sidenav-open")
    );
  }, []);

  function toggleSidenav() {
    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    if (isMobile) {
      document.body.classList.toggle("sidenav-open");
      document.body.classList.remove("sidenav-hidden");
      setToggled(document.body.classList.contains("sidenav-open"));
    } else {
      document.body.classList.toggle("sidenav-hidden");
      document.body.classList.remove("sidenav-open");
      setToggled(document.body.classList.contains("sidenav-hidden"));
    }
  }

  return (
    <div className="header">
      {/* Mobile/Desktop toggle button */}
      {!isPublicRoute && !isAuthRoute && (
        <button
  className="sidenav-toggle"
  aria-label="Toggle navigation"
  onClick={toggleSidenav}
>
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path
      d="M3 12h18M3 6h18M3 18h18"
      stroke="#fff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
</button>
)}

      {/* Only render when role is loaded to avoid broken redirects */}
      {roleLoaded && (
  user ? (
    <div
      className="header-link"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        cursor: "default"
      }}
    >
      <Image
        src="/Kosuke-Logo.png"
        alt="Kosuke Logo"
        width={40}
        height={40}
      />
      <h1 style={{ color: "#f1f1f1" }}>Kosuke Cleaning Services</h1>
    </div>
  ) : (
    <Link
      href="/"
      className="header-link"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
      }}
    >
      <Image
        src="/Kosuke-Logo.png"
        alt="Kosuke Logo"
        width={40}
        height={40}
      />
      <h1 style={{ color: "#f1f1f1" }}>Kosuke Cleaning Services</h1>
    </Link>
  )
)}
      {user && (
<Link href="/profile" className="profile-link" aria-label="Profile">
  <User size={20} />
</Link>
)}
      {isHome && (
          <>
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              ☰
            </button>

            <nav className={`home-nav ${mobileMenuOpen ? "open" : ""}`}>
              <a href="#hero" onClick={() => setMobileMenuOpen(false)}>Home</a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)}>Why Us</a>
              <a href="#services" onClick={() => setMobileMenuOpen(false)}>Services</a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
            </nav>
          </>
        )}
    </div>
  );
}
