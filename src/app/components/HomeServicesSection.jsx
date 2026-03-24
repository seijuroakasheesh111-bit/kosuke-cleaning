"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

export default function HomeServicesSection({id}) {
  const SERVICE_IMAGES = {
  1: "/services/1.jpeg",
  2: "/services/2.jpeg",
  3: "/services/3.jpeg",
  4: "/services/4.jpeg",
  5: "/services/5.jpeg",
  6: "/services/6.jpeg",
};

const DEFAULT_IMAGE = "/services/default.jpg";

  const [services, setServices] = useState([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase.from("services").select("*");
      setServices(data || []);
    };
    load();
  }, []);

  return (
    <div id={id} className="home-services-section">
    <section className="home-services">
      <div className="container">
        <h2 className="section-title">Our Cleaning Services</h2>
        <p className="section-subtitle">
          Reliable, detailed, and professionally managed cleaning solutions for homes and offices.
        </p>

        <div className="services-grid">
          {services.map((service) => (
            
            <div key={service.id} className="service-card">

  <div className="service-image">
    <img
      src={SERVICE_IMAGES[service.id] || DEFAULT_IMAGE}
      alt={service.name}
      className="service-img"
    />
  </div>

  <div className="card-header">
    <h3 className="service-name">{service.name}</h3>
    <div className="price">
      ₱{Number(service.price).toLocaleString()}
    </div>
  </div>
              <div className="divider" />

              <p className="service-description">
                {service.description}
              </p>

              <div className="card-footer">
  <Link href={`/services/${service.id}`}>
    <span className="book-btn">Book This Service</span>
  </Link>
</div>

            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .home-services {
          padding: 6rem 2rem;
          background: linear-gradient(180deg, #ffffff 0%, #f3f4f8 100%);
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .section-title {
          text-align: center;
          font-size: 2.8rem;
          font-weight: 800;
          margin-bottom: 0.75rem;
          background: linear-gradient(135deg, #2D266C, #000);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .section-subtitle {
          text-align: center;
          max-width: 700px;
          margin: 0 auto 3.5rem auto;
          font-size: 1.1rem;
          color: #1f2937;
          line-height: 1.6;
        }

        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
        }

        .service-card {
          background: #ffffff;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.07);
          border: 1px solid rgba(45, 38, 108, 0.05);
          transition: all 0.35s ease;
          display: flex;
          flex-direction: column;
        }

        .service-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 25px 60px rgba(45, 38, 108, 0.15);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .service-name {
          font-size: 1.3rem;
          font-weight: 700;
          color: #2D266C;
          margin: 0;
        }

        .price {
          background: linear-gradient(135deg, #2D266C, #3d35a0);
          color: white;
          padding: 0.4rem 0.9rem;
          border-radius: 12px;
          font-weight: 700;
          font-size: 0.95rem;
          box-shadow: 0 6px 18px rgba(45, 38, 108, 0.3);
        }

        .divider {
          height: 1px;
          background: rgba(0, 0, 0, 0.08);
          margin: 1.2rem 0;
        }

        .service-description {
          font-size: 0.95rem;
          line-height: 1.6;
          color: #111827; /* Not gray */
          flex: 1;
          margin-bottom: 1.8rem;
        }

        .home-services .service-card .service-description {
            color: #111827;
            }

        .card-footer {
          margin-top: auto;
        }

        .book-btn {
          display: block;
          text-align: center;
          padding: 0.9rem;
          border-radius: 12px;
          font-weight: 700;
          text-decoration: none;
          background: linear-gradient(135deg, #FBD238, #ffde5c);
          color: #2D266C;
          transition: all 0.3s ease;
          box-shadow: 0 8px 20px rgba(251, 210, 56, 0.3);
        }

        .book-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(251, 210, 56, 0.45);
        }
          .service-image{
  width:100%;
  height:180px;
  overflow:hidden;
  border-radius:14px;
  margin-bottom:1rem;
}

.service-img{
  width:100%;
  height:100%;
  object-fit:cover;
  display:block;
  transition:transform .35s ease;
}

.service-card:hover .service-img{
  transform:scale(1.05);
}

        @media (max-width: 768px) {
          .section-title {
            font-size: 2.2rem;
          }

          .services-grid {
            gap: 1.5rem;
          }

          .service-card {
            padding: 1.6rem;
          }
        }
      `}</style>
    </section>
    </div>
  );
}