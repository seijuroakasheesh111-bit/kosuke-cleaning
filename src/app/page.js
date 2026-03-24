"use client";
/**
 * Landing / Home page
 * Renders the hero section, features, and footer for the public-facing landing page.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import HomeServicesSection from "./components/HomeServicesSection";
import {
  ShieldCheck,
  Clock,
  Sparkles,
  BadgeCheck,
  Phone,
  MapPin
} from "lucide-react";
import AboutSection from "./components/AboutSection";

export default function LandingPage() {

  const router = useRouter();

  return (
    <main className="landing-page">
      {/* Hero Section */}
      <section id="hero" className="hero-section">
        <div className="hero-content">
          <div className="text-content">
            <h2 className="hero-title">
              Experience <span className="highlight">Spotless Living</span> with Kosuke
            </h2>
            <p className="hero-description">
              Professional home and office cleaning services tailored to your schedule. 
              Book trusted cleaners, track your appointments, and relax — we'll handle the rest.
            </p>
            {/* <div className="hero-actions">
              <button
                className="cta-button primary"
                onClick={() => router.push("/auth/login")}
              >
                Login
              </button>

              <button
                className="cta-button secondary"
                onClick={() => router.push("/auth/signup")}
              >
                Sign Up
              </button>
            </div> */}

              <div className="hero-actions">
  <button
    className="cta-button primary"
    onClick={() => {
      const el = document.getElementById("services");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }}
  >
    Book Now
  </button>
</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="features-section">
  <div className="container">
    <h3 className="section-title">Why Choose Kosuke?</h3>
    <div className="features-grid">
      
      <div className="feature-card">
        <div className="feature-icon">
          <ShieldCheck size={28} strokeWidth={2} />
        </div>
        <h4 className="feature-title">Trusted Professionals</h4>
        <p className="feature-description">
          Every cleaner is trained, background-checked, and dedicated to top-quality service.
        </p>
      </div>

      <div className="feature-card">
        <div className="feature-icon">
          <Clock size={28} strokeWidth={2} />
        </div>
        <h4 className="feature-title">Easy Online Booking</h4>
        <p className="feature-description">
          Book, reschedule, or cancel appointments anytime — all in a few clicks.
        </p>
      </div>

      <div className="feature-card">
        <div className="feature-icon">
          <BadgeCheck size={28} strokeWidth={2} />
        </div>
        <h4 className="feature-title">Affordable Packages</h4>
        <p className="feature-description">
          Transparent pricing with flexible plans for homes, offices, and recurring services.
        </p>
      </div>

    </div>
  </div>
</section>
      <HomeServicesSection id="services" />
      <AboutSection id="about" />

      <style jsx>{`
        .landing-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #2D266C 0%, #1a1a2e 50%, #0f0f1a 100%);
          color: white;
          position: relative;
          overflow-x: hidden;
        }

        /* Hero Section */
        .hero-section {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          padding: 2rem;
          position: relative;
        }

        .hero-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
          max-width: 1200px;
          width: 100%;
        }

        .text-content {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .hero-title {
          font-size: 3.5rem;
          font-weight: 800;
          line-height: 1.1;
          margin: 0;
          background: linear-gradient(135deg, #ffffff 0%, #FBD238 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .highlight {
          background: linear-gradient(135deg, #FBD238, #ffde5c);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-description {
          font-size: 1.25rem;
          color: rgba(255, 255, 255, 0.8);
          line-height: 1.6;
          max-width: 500px;
          margin: 0;
        }

        .hero-actions {
          display: flex;
          gap: 1rem;
          margin-top: 1rem;
        }

        .cta-button {
          padding: 1rem 2rem;
          border-radius: 12px;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          font-size: 1.125rem;
          border: 2px solid transparent;
        }

        .cta-button.primary {
          background: linear-gradient(135deg, #2D266C, #3d35a0);
          color: white;
          box-shadow: 0 6px 20px rgba(45, 38, 108, 0.4);
        }

        .cta-button.primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(45, 38, 108, 0.6);
          background: linear-gradient(135deg, #3d35a0, #2D266C);
        }

        .cta-button.secondary {
          background: transparent;
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.3);
        }

        .cta-button.secondary:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: #FBD238;
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(251, 210, 56, 0.2);
        }

        .hero-image {
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .hero-img {
          border-radius: 24px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          filter: drop-shadow(0 10px 30px rgba(251, 210, 56, 0.2));
          animation: float 6s ease-in-out infinite;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        /* Features Section */
        .features-section {
          padding: 6rem 2rem;
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .section-title {
          font-size: 3rem;
          font-weight: 800;
          text-align: center;
          margin: 0 0 4rem 0;
          background: linear-gradient(135deg, #ffffff, #FBD238);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
        }

        .feature-card {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 20px;
          padding: 2.5rem 2rem;
          text-align: center;
          transition: all 0.4s ease;
          position: relative;
          overflow: hidden;
        }

        .feature-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(251, 210, 56, 0.1), transparent);
          transition: left 0.6s ease;
        }

        .feature-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
          border-color: #FBD238;
        }

        .feature-card:hover::before {
          left: 100%;
        }

        .feature-icon {
          font-size: 3rem;
          margin-bottom: 1.5rem;
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
        }

        .feature-title {
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0 0 1rem 0;
          color: #FBD238;
        }

        .feature-description {
          color: rgba(255, 255, 255, 0.8);
          line-height: 1.6;
          margin: 0;
        }

        /* Footer */
        .footer {
          padding: 2rem;
          background: rgba(0, 0, 0, 0.3);
          text-align: center;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .footer-text {
          color: rgba(255, 255, 255, 0.6);
          margin: 0;
          font-size: 0.9rem;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .hero-content {
            grid-template-columns: 1fr;
            gap: 3rem;
            text-align: center;
          }

          .hero-title {
            font-size: 2.5rem;
          }

          .hero-actions {
            justify-content: center;
            flex-wrap: wrap;
          }

          .features-grid {
            grid-template-columns: 1fr;
          }

          .section-title {
            font-size: 2.5rem;
          }

          .hero-img {
            width: 300px;
            height: 300px;
          }
        }

        @media (max-width: 480px) {
          .hero-title {
            font-size: 2rem;
          }

          .section-title {
            font-size: 2rem;
          }

          .cta-button {
            padding: 0.875rem 1.5rem;
            font-size: 1rem;
          }
        }

        /* Reduced motion for accessibility */
        @media (prefers-reduced-motion: reduce) {
          .hero-img {
            animation: none;
          }
          
          .feature-card, .cta-button {
            transition: none;
          }
          
          .feature-card:hover, .cta-button:hover {
            transform: none;
          }
          
          .feature-card::before {
            display: none;
          }
        }
      `}</style>
    </main>
  );
}
