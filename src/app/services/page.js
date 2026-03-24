"use client";
/**
 * Services listing page
 * Fetches available services and renders a grid of service cards.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

export default function ServicesPage() {
  const [services, setServices] = useState([]);

  useEffect(() => {
    const fetchServices = async () => {
      const supabase = createClient();
      const { data, error } = await supabase.from("services").select("*");

      if (error) {
        console.error("Error fetching services:", error);
        return;
      }

      setServices(data || []);
    };

    fetchServices();
  }, []);

  return (
    <div className="page-container">
      <h1 className="page-title">Our Services</h1>
      <div className="services-grid">
        {services.map((service) => (
          <Link
            key={service.id}
            href={`/services/${service.id}`}
            className="service-card-link"
          >
            <div className="service-card">
              <div className="card-header">
                <h2 className="service-name">{service.name}</h2>
                <div className="price-badge">₱{service.price.toFixed(2)}</div>
              </div>
              <p className="service-description">{service.description}</p>
              <div className="card-footer">
                <span className="cta-text">Select Service</span>
                <div className="arrow-icon">→</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <style jsx>{`
        .page-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 1rem;
          min-height: 100vh;
        }

        .page-title {
          font-size: 2.5rem;
          font-weight: 800;
          text-align: center;
          margin-bottom: 2rem;
          background: linear-gradient(135deg, #2D266C 0%, #1a1a1a 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
          align-items: start; /* Changed from stretch to start */
        }

        .service-card-link {
          text-decoration: none;
          display: block;
        }

        .service-card {
          background: var(--bg-secondary);
          border: 2px solid var(--border-color);
          border-radius: 16px;
          padding: 1.25rem; /* Reduced padding */
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          position: relative;
          overflow: hidden;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          height: auto; /* Changed from 100% to auto */
          display: flex;
          flex-direction: column;
          min-height: 160px; /* Reduced minimum height */
        }

        .service-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #2D266C, #FBD238);
          transform: scaleX(0);
          transition: transform 0.3s ease;
        }

        .service-card:hover {
          transform: translateY(-3px); /* Reduced hover lift */
          border-color: #2D266C;
          box-shadow: 
            0 8px 20px rgba(45, 38, 108, 0.12),
            0 0 0 1px rgba(45, 38, 108, 0.05);
        }

        .service-card:hover::before {
          transform: scaleX(1);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 0.5rem; /* Reduced margin */
          gap: 0.5rem; /* Reduced gap */
        }

        .service-name {
          font-size: 1.1rem; /* Slightly smaller font */
          font-weight: 700;
          color: var(--brand);
          margin: 0;
          line-height: 1.3;
          flex: 1;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          min-height: 2.4em; /* Reduced min-height */
        }

        .price-badge {
          background: linear-gradient(135deg, #2D266C, #3d35a0);
          color: white;
          padding: 0.3rem 0.7rem; /* Reduced padding */
          border-radius: 8px;
          font-weight: 700;
          font-size: 0.9rem; /* Smaller font */
          white-space: nowrap;
          box-shadow: 0 2px 6px rgba(45, 38, 108, 0.2);
          transition: all 0.3s ease;
          flex-shrink: 0;
        }

        .service-card:hover .price-badge {
          background: linear-gradient(135deg, #FBD238, #ffde5c);
          color: #2D266C;
          transform: scale(1.05);
        }

        .service-description {
          color: var(--text-secondary);
          line-height: 1.4; /* Tighter line height */
          margin: 0 0 0.75rem 0; /* Reduced margin */
          flex: 1;
          font-size: 0.85rem; /* Smaller font */
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2; /* Reduced to 2 lines */
          -webkit-box-orient: vertical;
          min-height: 2.8em; /* Reduced min-height */
        }

        .card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 0.5rem; /* Reduced padding */
          border-top: 1px solid #f0f0f0;
          margin-top: auto;
          flex-shrink: 0;
        }

        .cta-text {
          color: #2D266C;
          font-weight: 600;
          font-size: 0.75rem; /* Smaller font */
          text-transform: uppercase;
          letter-spacing: 0.5px;
          transition: color 0.3s ease;
        }

        .arrow-icon {
          color: #2D266C;
          font-size: 1rem; /* Smaller icon */
          font-weight: 700;
          transition: all 0.3s ease;
        }

        .service-card:hover .cta-text {
          color: #FBD238;
        }

        .service-card:hover .arrow-icon {
          color: #FBD238;
          transform: translateX(2px); /* Reduced movement */
        }

        /* Loading state */
        .services-grid:empty::before {
          content: 'Loading services...';
          text-align: center;
          color: #666;
          font-size: 1.125rem;
          grid-column: 1 / -1;
          padding: 2rem;
        }

        /* Tablet */
        @media (max-width: 1024px) {
          .services-grid {
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 1.25rem;
          }
          
          .service-card {
            padding: 1.125rem;
            min-height: 150px;
          }
        }

        /* Mobile */
        @media (max-width: 768px) {
          .page-container {
            padding: 1rem;
          }

          .page-title {
            font-size: 2rem;
            margin-bottom: 1.5rem;
          }

          .services-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
            max-width: 400px;
            margin: 0 auto;
          }

          .service-card {
            padding: 1rem;
            border-radius: 14px;
            min-height: 140px;
          }

          .service-card:hover {
            transform: translateY(-2px);
          }

          .service-name {
            font-size: 1rem;
            min-height: 2.2em;
          }

          .price-badge {
            font-size: 0.85rem;
            padding: 0.25rem 0.6rem;
          }

          .service-description {
            font-size: 0.8rem;
            min-height: 2.6em;
          }
        }

        /* Small mobile devices */
        @media (max-width: 480px) {
          .services-grid {
            grid-template-columns: 1fr;
          }
          
          .service-card {
            padding: 0.875rem;
            min-height: 130px;
          }

          .card-header {
            flex-direction: column;
            align-items: stretch;
            gap: 0.5rem;
          }

          .price-badge {
            align-self: flex-start;
          }

          .service-name {
            font-size: 0.95rem;
            min-height: 2em;
          }

          .service-description {
            font-size: 0.75rem;
            min-height: 2.4em;
          }
        }

        /* Reduced motion for accessibility */
        @media (prefers-reduced-motion: reduce) {
          .service-card {
            transition: none;
          }
          
          .service-card:hover {
            transform: none;
          }
          
          .service-card:hover .price-badge,
          .service-card:hover .arrow-icon {
            transform: none;
          }
        }
      `}</style>
    </div>
  );
}