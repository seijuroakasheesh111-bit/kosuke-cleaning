"use client";

import { Sparkles, ShieldCheck, Users, Leaf, Target, Eye } from "lucide-react";

export default function AboutPage({ id }) {
  return (
    <div id={id} className="about-container">
      {/* Header / Hero */}
      <section className="hero-section">
        <h1 className="hero-title">About Kosuke Cleaning Services</h1>
        <p className="hero-subtitle">
          Delivering spotless spaces, trusted professionals, and consistent
          quality — every time.
        </p>
      </section>

      {/* Vision */}
      <section className="vision-mission-section">
        <div className="vm-card">
          <Eye size={36} className="vm-icon" />
          <h2 className="vm-title">Our Vision</h2>
          <p className="vm-text">
            To make every home and space feel fresh, clean, and comfortable for
            every family.
          </p>
        </div>

        <div className="vm-card">
          <Target size={36} className="vm-icon" />
          <h2 className="vm-title">Our Mission</h2>
          <p className="vm-text">
            To provide fast, high-quality, and reliable cleaning services that
            bring comfort and peace of mind to our clients.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="values-section">
        <h2 className="section-title">What We Stand For</h2>

        <div className="values-grid">
          <div className="value-card">
            <Sparkles size={40} className="value-icon" />
            <h3>Quality Cleaning</h3>
            <p>
              We go beyond surface cleaning — providing deep, thorough service
              for every home or workspace.
            </p>
          </div>

          <div className="value-card">
            <ShieldCheck size={40} className="value-icon" />
            <h3>Trusted Professionals</h3>
            <p>
              Our cleaners are background-checked, trained, and dedicated to
              maintaining high service standards.
            </p>
          </div>

          <div className="value-card">
            <Users size={40} className="value-icon" />
            <h3>Client-Centered Approach</h3>
            <p>
              Your satisfaction is our priority — we tailor our services to fit
              your schedule, budget, and preferences.
            </p>
          </div>

          <div className="value-card">
            <Leaf size={40} className="value-icon" />
            <h3>Eco-Friendly Practices</h3>
            <p>
              We use safe, environmentally friendly products whenever possible
              to protect your family and the planet.
            </p>
          </div>
        </div>
      </section>

      {/* Footer Statement */}
      <section className="closing-section">
        <p>
          Kosuke Cleaning Services — where cleanliness meets reliability and
          trust.
        </p>
      </section>

      <style jsx>{`
        .about-container {
  padding: 4rem 1rem;
  background: linear-gradient(135deg, #2D266C 0%, #1a1a2e 50%, #0f0f1a 100%);
  color: #2D266C;
}

        /* Hero Section */
        .hero-section {
          text-align: center;
          margin-bottom: 3.5rem;
          padding: 3rem 1.5rem;
          background: linear-gradient(135deg, #2d266c, #3d35a0);
          border-radius: 20px;
          color: white;
        }

        .hero-title {
          font-size: 2.75rem;
          font-weight: 800;
          margin: 0;
        }

        .hero-subtitle {
          margin-top: 1rem;
          font-size: 1.25rem;
          opacity: 0.9;
          max-width: 650px;
          margin-left: auto;
          margin-right: auto;
        }

        /* Vision & Mission */
        .vision-mission-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
          margin-bottom: 3.5rem;
        }

        .vm-card {
          background: white;
          border-radius: 18px;
          padding: 2.25rem 2rem;
          text-align: center;
          border: 2px solid #f0f0f0;
          box-shadow: 0 6px 22px rgba(0, 0, 0, 0.06);
          transition: all 0.3s ease;
        }

        .vm-card:hover {
          transform: translateY(-6px);
          border-color: #2d266c;
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.12);
        }

        .vm-icon {
          color: #fbd238;
          margin-bottom: 1rem;
        }

        .vm-title {
          font-size: 1.6rem;
          font-weight: 800;
          margin-bottom: 0.75rem;
        }

        .vm-text {
          font-size: 1.05rem;
          color: #444;
          line-height: 1.6;
        }

        /* Values */
        .values-section {
          margin-bottom: 3rem;
        }

        .section-title {
          font-size: 1.9rem;
          font-weight: 800;
          color: #ffffff;
          text-align: center;
          margin-bottom: 2rem;
        }

        .values-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        .value-card {
          background: white;
          border: 2px solid #f0f0f0;
          padding: 2rem;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
          text-align: center;
          transition: all 0.3s ease;
        }

        .value-card:hover {
          transform: translateY(-6px);
          border-color: #2d266c;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
        }

        .value-icon {
          color: #fbd238;
          margin-bottom: 1rem;
        }

        .value-card h3 {
          margin: 0 0 0.5rem 0;
          font-size: 1.25rem;
        }

        .value-card p {
          color: #555;
          font-size: 0.95rem;
          line-height: 1.6;
        }

        .closing-section {
          text-align: center;
          font-size: 1.25rem;
          font-weight: 600;
          margin-top: 3rem;
          color: #ffffff;
        }

        /* Responsive */
        @media (max-width: 600px) {
          .hero-title {
            font-size: 2.1rem;
          }
          .hero-subtitle {
            font-size: 1rem;
          }
        }
      `}</style>
    </div>
  );
}
