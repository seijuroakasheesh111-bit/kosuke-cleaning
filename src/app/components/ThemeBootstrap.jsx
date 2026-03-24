"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";

export default function ThemeBootstrap() {
  const supabase = createClient();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    async function applyThemeFromProfile() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        // Guest fallback
        if (!user) {
          const cached = localStorage.getItem("theme");
          if (cached) {
            document.documentElement.setAttribute("data-theme", cached);
          }
          return;
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("theme")
          .eq("id", user.id)
          .single();

        const theme =
          profile?.theme ||
          localStorage.getItem("theme") ||
          "light";

        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
      } catch (e) {
        console.error("Theme bootstrap failed:", e);
      }
    }

    applyThemeFromProfile();
  }, []);

  return null;
}
