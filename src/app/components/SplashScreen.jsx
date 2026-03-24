"use client";
import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [hide, setHide] = useState(false);

  useEffect(() => {
    // Delay only controls the fade-out, not when the splash appears.
    const timer = setTimeout(() => {
      setHide(true);

      // Reveal app content after fade-out
      const app = document.getElementById("app-content");
      if (app) app.style.display = "block";
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`splash-screen ${hide ? "hide" : ""}`}>
      <div className="spinner"></div>

      <style jsx>{`
        .splash-screen {
          position: fixed;
          inset: 0;
          background: #1a1a2e;
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 999999;
          opacity: 1;
          transition: opacity 0.4s ease;
        }

        .splash-screen.hide {
          opacity: 0;
          pointer-events: none;
        }

        .spinner {
          width: 60px;
          height: 60px;
          border: 6px solid rgba(255, 255, 255, 0.2);
          border-top-color: #FBD238;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
