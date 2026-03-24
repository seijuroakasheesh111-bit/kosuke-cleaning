"use client";
/**
 * LogoutButton component
 * Simple client-side button that signs the user out via Supabase and redirects.
 */
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function LogoutButton({ redirectTo = "/auth/login" }) {
  const supabase = createClient();
  const router = useRouter();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) return alert("Logout error: " + error.message);

    router.push(redirectTo);
  }

  return (
    <button
      onClick={handleLogout}
      style={{
        padding: "8px 16px",
        backgroundColor: "#f87171",
        color: "white",
        border: "none",
        borderRadius: 6,
        cursor: "pointer",
      }}
    >
      Logout
    </button>
  );
}
