"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  X,
  MapPin,
  Clock,
  Calendar,
  Sparkles,
} from "lucide-react";

export default function OrderDetailsModal({ orderId, onClose }) {
  const supabase = createClient();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrder() {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          id,
          name,
          address,
          date,
          start_time,
          end_time,
          status,
          notes,
          services(name, price)
        `)
        .eq("id", orderId)
        .single();

      if (!error) setOrder(data);
      setLoading(false);
    }

    fetchOrder();
  }, [orderId]);

  if (!order) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="modal-header">
          <h2>
            <Sparkles size={20} />
            Order Details
          </h2>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <p className="loading">Loading...</p>
        ) : (
          <>
            {/* SERVICE */}
            <div className="section">
              <h3>{order.services?.name}</h3>
              <span className="price">₱{order.services?.price}</span>
            </div>

            {/* DETAILS */}
            <div className="details">
              <div className="row">
                <Calendar size={18} />
                <span>{new Date(order.date).toDateString()}</span>
              </div>

              <div className="row">
                <Clock size={18} />
                <span>
                  {order.start_time} – {order.end_time}
                </span>
              </div>

              <div className="row">
                <MapPin size={18} />
                <span>{order.address}</span>
              </div>
            </div>

            {order.notes && (
              <div className="notes">
                <strong>Notes</strong>
                <p>{order.notes}</p>
              </div>
            )}

            {/* STATUS */}
            <div className="status">
              Status: <span>{order.status}</span>
            </div>
          </>
        )}
      </div>

      <style jsx>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
        }

        .modal {
          background: var(--card-bg);
          color: var(--text-secondary);
          width: 100%;
          max-width: 480px;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
          animation: pop 0.2s ease;
        }

        @keyframes pop {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .modal-header h2 {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--brand);
        }

        .close-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          color: var(--muted);
        }

        .section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .section h3 {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 700;
        }

        .price {
          font-weight: 700;
          color: var(--accent);
        }

        .details {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .row {
          display: flex;
          gap: 0.5rem;
          align-items: flex-start;
          font-size: 0.95rem;
        }

        .notes {
          background: var(--bg-tertiary);
          padding: 0.75rem;
          border-radius: 10px;
          margin-bottom: 1rem;
        }

        .notes p {
          margin: 0.25rem 0 0;
          font-size: 0.9rem;
        }

        .status {
          font-weight: 600;
          text-align: right;
        }
      `}</style>
    </div>
  );
}
