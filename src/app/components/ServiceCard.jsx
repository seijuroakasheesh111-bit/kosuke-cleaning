/**
 * ServiceCard component
 * Displays a single service preview card used on the services listing page.
 */
import Link from "next/link";

export default function ServiceCard({ id, slug, title, price }) {
  return (
    <Link href={`/services/${slug}`}>
      <div className="service-card">
        <div className="card-content">
          <h3 className="card-title">{title}</h3>
          <p className="card-price">₱{price}</p>
          <div className="card-hover-effect"></div>
        </div>

        <style jsx>{`
          .service-card {
            background: var(--bg-secondary);
            border: 1px solid var(--border-color);
            border-radius: 20px;
            padding: 1.5rem;
            cursor: pointer;
            transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            position: relative;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.06),
              0 2px 4px -1px rgba(0, 0, 0, 0.04);
          }

          .service-card::before {
            content: "";
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 1px;
            background: linear-gradient(
              90deg,
              transparent 0%,
              rgba(102, 126, 234, 0.4) 50%,
              transparent 100%
            );
          }

          .service-card:hover {
            transform: translateY(-8px) scale(1.02);
            box-shadow: 0 25px 50px -12px rgba(102, 126, 234, 0.25),
              0 0 0 1px rgba(102, 126, 234, 0.1),
              inset 0 1px 0 rgba(255, 255, 255, 0.9);
            border-color: rgba(102, 126, 234, 0.3);
          }

          .service-card:active {
            transform: translateY(-4px) scale(1.01);
            transition-duration: 0.1s;
          }

          .card-content {
            position: relative;
            z-index: 2;
          }

          .card-hover-effect {
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(
              90deg,
              transparent,
              rgba(102, 126, 234, 0.05),
              transparent
            );
            transition: left 0.6s ease;
            z-index: 1;
          }

          .service-card:hover .card-hover-effect {
            left: 100%;
          }

          .card-title {
            font-size: 1.25rem;
            font-weight: 700;
            color: var(--text-primary);
            margin: 0 0 0.75rem 0;
            line-height: 1.4;
            background: linear-gradient(135deg, var(--brand) 0%, #4a5568 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }

          .card-price {
            font-size: 1.5rem;
            font-weight: 800;
            color: var(--brand);
            margin: 0;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.06);
            position: relative;
            display: inline-block;
          }

          .card-price::after {
            content: "";
            position: absolute;
            bottom: -4px;
            left: 0;
            width: 100%;
            height: 2px;
            background: linear-gradient(90deg, #667eea, transparent);
            border-radius: 2px;
            transform: scaleX(0.8);
            transition: transform 0.3s ease;
          }

          .service-card:hover .card-price::after {
            transform: scaleX(1);
          }

          /* Responsive design */
          @media (max-width: 768px) {
            .service-card {
              padding: 1.25rem;
              border-radius: 16px;
            }

            .service-card:hover {
              transform: translateY(-4px) scale(1.01);
            }

            .card-title {
              font-size: 1.125rem;
            }

            .card-price {
              font-size: 1.375rem;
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

            .card-hover-effect {
              display: none;
            }
          }
        `}</style>
      </div>
    </Link>
  );
}
