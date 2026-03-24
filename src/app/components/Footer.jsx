"use client";

import {
  Mail,
  Phone,
  Facebook,
  Instagram,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-item">
          <Mail size={20} />
          <a href="mailto:wjnbarte@gmail.com">
            wjnbarte@gmail.com
          </a>
        </div>

        <div className="footer-item">
          <Phone size={20} />
          <span>0928 511 1256</span>
        </div>

        <div className="footer-item">
          <Facebook size={20} />
          <a
            href="https://www.facebook.com/kosukecleaningservices2022/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Facebook
          </a>
        </div>

        <div className="footer-item">
          <Instagram size={20} />
          <a
            href="https://www.instagram.com/kosukecleaning/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Kosuke Cleaning Services. All rights reserved.
      </div>

      <style jsx>{`
        .footer {
          background: var(--brand);
          color: var(--text-on-brand);
          padding: 2rem 1.5rem;
          margin-top: auto;
        }

        .footer-content {
          display: flex;
          flex-wrap: wrap;
          gap: 1.5rem 2.5rem;
          justify-content: center;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .footer-item {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-size: 1rem;
          font-weight: 500;
        }

        .footer-item a {
          color: var(--accent);
          text-decoration: none;
          font-weight: 600;
        }

        .footer-item a:hover {
          text-decoration: underline;
        }

        .footer-bottom {
          text-align: center;
          font-size: 0.9rem;
          opacity: 0.9;
        }

        /* Dark mode */
        :root[data-theme="dark"] .footer {
          background: #0b0d12;
          color: var(--text-primary);
        }

        :root[data-theme="dark"] .footer-item a {
          color: var(--accent);
        }

        /* Responsive */
        @media (max-width: 600px) {
          .footer-content {
            flex-direction: column;
            gap: 1rem;
          }
        }
      `}</style>
    </footer>
  );
}
