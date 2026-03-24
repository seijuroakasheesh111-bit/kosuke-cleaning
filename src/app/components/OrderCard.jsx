"use client";

import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { useState } from "react";

// Lucide Icons
import {
  MapPin,
  Phone,
  Tag,
  FileText,
  Sparkles,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

export default function OrderCard({
  order,
  showActions = true,
  onClick,
  onAccept,
}) {
  const supabase = createClient();
  const [message, setMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  async function handleAccept() {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      alert("You must be logged in as a cleaner to accept orders.");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, role")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "cleaner") {
      alert("You must be logged in as a cleaner to accept orders.");
      return;
    }

    setIsProcessing(true);
    setMessage("");

    const { error } = await supabase
      .from("orders")
      .update({
        status: "taken",
        cleaner_id: profile.id,
      })
      .eq("id", order.id);

    if (error) {
      setMessage("❌ Failed to accept order. Please try again.");
    } else {
      setMessage("✅ Order accepted successfully!");
    }

    setIsProcessing(false);
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "var(--status-pending)";
      case "taken":
        return "var(--status-taken)";
      case "completed":
        return "var(--status-completed)";
      case "cancelled":
        return "var(--status-cancelled)";
      default:
        return "var(--muted)";
    }
  }; 

  const getStatusText = (status) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "taken":
        return "In Progress";
      case "completed":
        return "Completed";
      case "cancelled":
        return "Cancelled";
      default:
        return status;
    }
  };

  return (
    <div className="order-card" onClick={onClick} role="button">
      {/* HEADER */}
      <div className="card-header">
        <div className="customer-info">
          <h2 className="customer-name">{order.name}</h2>
          <div
            className="status-badge"
            style={{ backgroundColor: getStatusColor(order.status) }}
          >
            {getStatusText(order.status)}
          </div>
        </div>

        {/* SERVICE TAG */}
        <div className="service-info">
          <Sparkles size={18} className="text-purple-800" />
          <div className="service-details">
            <span className="service-name">{order.services?.name}</span>
            <span className="service-price">₱{order.services?.price}</span>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="card-content">
        <div className="info-row">
          <MapPin size={18} className="text-gray-700 mt-1" />
          <div className="text">{order.address}</div>
        </div>

        <div className="info-row">
          <Phone size={18} className="text-gray-700 mt-1" />
          <div className="text">{order.contact_number}</div>
        </div>

        {order.landmark && (
          <div className="info-row">
            <Tag size={18} className="text-gray-700 mt-1" />
            <div className="text">
              <span className="label">Landmark:</span> {order.landmark}
            </div>
          </div>
        )}

        {order.notes && (
          <div className="info-row">
            <FileText size={18} className="text-gray-700 mt-1" />
            <div className="text">
              <span className="label">Notes:</span> {order.notes}
            </div>
          </div>
        )}
      </div>

      {/* FOOTER */}
      <div className="card-footer">
        {showActions && order.status === "pending" && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAccept(order.id); 
            }}
            disabled={isProcessing}
            className={`accept-button ${isProcessing ? "processing" : ""}`}
          >

            {isProcessing ? (
              <>
                <div className="spinner"></div>
                Accepting...
              </>
            ) : (
              <>
                <CheckCircle size={18} /> Accept Order
              </>
            )}
          </button>
        )}

        {message && (
          <div
            className={`message ${
              message.includes("✅") ? "success" : "error"
            }`}
          >
            {message}
          </div>
        )}

        <Link href={`/cleaner/order/${order.id}`} className="details-link">
          View Full Details
          <ArrowRight size={16} className="arrow" />
        </Link>
      </div>

      {/* ORIGINAL STYLES REMAIN UNCHANGED BELOW */}
      <style jsx>{`
        .order-card {
          background: var(--card-bg);
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
          border: 1px solid var(--border-color);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .order-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, var(--brand), var(--accent));
        }
        .order-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.12);
        }

        /* HEADER */
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
          gap: 1rem;
        }
        .customer-info {
          flex: 1;
        }
        .customer-name {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--brand);
          margin: 0 0 0.5rem 0;
        }
        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          color: var(--text-on-brand);
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .service-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: var(--bg-tertiary);
          padding: 0.5rem 0.75rem;
          border-radius: 10px;
          border: 1px solid var(--border-color);
        }
        .service-details {
          display: flex;
          flex-direction: column;
        }
        .service-name {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--brand);
        }
        .service-price {
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--accent);
          background: var(--brand);
          padding: 0.125rem 0.5rem;
          border-radius: 6px;
          margin-top: 0.125rem;
        }

        /* INFO ROWS */
        .info-row {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
        }
        .text {
          flex: 1;
          color: var(--text-primary);
          font-size: 0.9rem;
        }
        .label {
          font-weight: 600;
          color: var(--brand);
        }

        /* FOOTER */
        .card-footer {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .accept-button {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 10px;
          font-size: 0.9rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .details-link {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          color: var(--brand);
          font-weight: 600;
          padding: 0.5rem;
          border-radius: 8px;
          background: rgba(45, 38, 108, 0.05);
          transition: 0.3s ease;
        }

        .details-link:hover {
          background: rgba(45, 38, 108, 0.1);
          color: var(--accent);
        }
      `}</style>
    </div>
  );
}
