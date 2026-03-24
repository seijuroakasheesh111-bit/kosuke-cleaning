"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";

export default function MyOrdersClient() {
  const supabase = createClient();
  const searchParams = useSearchParams();

  const status = searchParams.get("status") || "all";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [client, setClient] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    async function init() {
      // Wait for Supabase auth
      const authRes = await supabase.auth.getUser();

      if (authRes.error) {
        window.location.href = "/auth/login";
        return;
      }

      const user = authRes.data.user;

      if (!user) {
        // Auth still hydrating — show safe fallback
        setAuthReady(false);
        return;
      }

      setAuthReady(true);

      // Fetch client profile
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", user.id)
        .single();

      if (profileError || !profile || profile.role !== "client") {
        window.location.href = "/auth/login";
        return;
      }

      setClient(profile);

      async function fetchOrders() {
        setLoading(true);

        let query = supabase
          .from("orders")
          .select(
            `
            id,
            status,
            created_at,
            address,
            notes,
            client_id,
            cleaner_id,
            service_id,
            services:service_id (
              name,
              price
            ),
            cleaners:cleaner_id (
              full_name
            )
          `
          )
          .eq("client_id", profile.id);

        // Apply status filter
        if (status === "active") {
          query = query.in("status", ["pending", "taken", "in_progress"]);
        } else if (status === "completed") {
          query = query.eq("status", "completed");
        } else if (status === "cancelled") {
          query = query.eq("status", "cancelled");
        }

        const { data, error } = await query.order("created_at", {
          ascending: false
        });

        if (!error) setOrders(data || []);
        setLastUpdated(new Date());
        setLoading(false);
      }

      await fetchOrders();

      // Auto-refresh every 30s
      const interval = setInterval(fetchOrders, 30000);
      return () => clearInterval(interval);
    }

    init();
  }, [status]);

  async function handleCancel(orderId) {
    if (!confirm("Cancel this order?")) return;

    setActionLoading(orderId);

    const { error } = await supabase
      .from("orders")
      .update({ status: "cancelled" })
      .eq("id", orderId)
      .eq("client_id", client?.id);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: "cancelled" } : o
        )
      );
    } else {
      alert("Failed to cancel order.");
    }

    setActionLoading(null);
  }

  const getStatusColor = (s) =>
    ({
      pending: "#FBD238",
      taken: "#3B82F6",
      in_progress: "#8B5CF6",
      completed: "#10B981",
      cancelled: "#EF4444"
    }[s] || "#6B7280");

  const getStatusText = (s) =>
    ({
      pending: "Pending",
      taken: "Accepted",
      in_progress: "In Progress",
      completed: "Completed",
      cancelled: "Cancelled"
    }[s] || s);

  // While auth is hydrating
  if (!authReady) {
    return (
      <div className="flex flex-col items-center justify-center p-10 text-gray-600">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-300 border-t-purple-700 mb-3"></div>
        Checking session...
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-10 text-gray-600">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-purple-700 mb-3"></div>
        Loading your orders...
      </div>
    );
  }

  function printReceipt(order) {
  const receiptHtml = `
    <html>
      <head>
        <title>Receipt #${order.id}</title>
        <style>
          @page {
            margin: 0;
          }

          body {
            font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            font-size: 12px;
            margin: 0;
            padding: 12px;
            color: #000;
          }

          .receipt {
            max-width: 320px;
            margin: 0 auto;
            line-height: 1.4;
          }

          .center {
            text-align: center;
          }

          .divider {
            border-top: 1px dashed #000;
            margin: 8px 0;
          }

          .row {
            display: flex;
            justify-content: space-between;
            gap: 12px;
          }

          .total {
            font-weight: 700;
          }

          .footer {
            text-align: center;
            margin-top: 12px;
            font-size: 11px;
          }
        </style>
      </head>
      <body>
        <div class="receipt">
          <div class="center">
            <strong>Kosuke Cleaning Services</strong><br />
            Official Service Receipt
          </div>

          <div class="divider"></div>

          <div class="row">
            <span>Order ID</span>
            <span>#${order.id}</span>
          </div>
          <div class="row">
            <span>Date</span>
            <span>${new Date(order.created_at).toLocaleDateString()}</span>
          </div>

          <div class="divider"></div>

          <div class="row">
            <span>Service</span>
            <span>${order.services?.name || "-"}</span>
          </div>
          <div class="row">
            <span>Price</span>
            <span>₱${order.services?.price || "0.00"}</span>
          </div>

          <div class="divider"></div>

          <div class="row total">
            <span>Total</span>
            <span>₱${order.services?.price || "0.00"}</span>
          </div>

          <div class="divider"></div>

          <div class="footer">
            Thank you for choosing<br />
            Kosuke Cleaning Services
          </div>
        </div>

        <script>
          window.onload = () => window.print();
        </script>
      </body>
    </html>
  `;

  const printWindow = window.open("", "_blank", "width=400,height=600");
  printWindow.document.open();
  printWindow.document.write(receiptHtml);
  printWindow.document.close();
}


  return (
    <div className="my-orders-container">
      {/* HEADER */}
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">🧺 My Orders</h1>
          <p className="page-subtitle">Track and manage your cleaning orders</p>
          {lastUpdated && (
            <p className="last-updated">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>

        <Link href="/services" className="new-order-button">
          + New Order
        </Link>
      </div>

      {/* EMPTY STATE */}
      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h3>No orders yet</h3>
          <p>Create your first cleaning order!</p>
          <Link href="/services" className="cta-button">
            Create Order
          </Link>
        </div>
      ) : (
        <div className="orders-grid">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              {/* CARD HEADER */}
              <div className="card-header">
                <div className="order-info">
                  <h3 className="order-title">
                    {order.services?.name || "Cleaning Service"}
                  </h3>
                  <div
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(order.status) }}
                  >
                    {getStatusText(order.status)}
                  </div>
                </div>

                <div className="order-price">
                  ₱{order.services?.price?.toLocaleString() || "0.00"}
                </div>
              </div>

              {/* CARD BODY */}
              <div className="card-content">
                <div className="info-row">
                  <div className="info-label">Order ID:</div>
                  <div className="info-value">#{order.id}</div>
                </div>

                <div className="info-row">
                  <div className="info-label">Created:</div>
                  <div className="info-value">
                    {new Date(order.created_at).toLocaleString()}
                  </div>
                </div>

                {order.address && (
                  <div className="info-row">
                    <div className="info-label">Address:</div>
                    <div className="info-value">{order.address}</div>
                  </div>
                )}

                {order.notes && (
                  <div className="info-row">
                    <div className="info-label">Notes:</div>
                    <div className="info-value notes">{order.notes}</div>
                  </div>
                )}
              </div>

              {/* ACTIONS */}
              <div className="card-actions">
                {order.status === "pending" && (
                  <button
                    onClick={() => handleCancel(order.id)}
                    disabled={actionLoading === order.id}
                    className="cancel-button"
                  >
                    {actionLoading === order.id ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                        Cancelling...
                      </>
                    ) : (
                      "❌ Cancel Order"
                    )}
                  </button>
                )}

                {order.status === "completed" && (
                  <>
                    <div className="completed-badge">🏆 Completed</div>
                    <button
                      onClick={() => printReceipt(order)}
                      className="print-receipt-button"
                    >
                      🧾 Print Receipt
                    </button>
                  </>
                )}


                {order.status === "cancelled" && (
                  <div className="cancelled-badge">❌ Cancelled</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
  /* =====================
     PAGE WRAPPER
  ====================== */
  .my-orders-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem 1rem;
  }

  /* =====================
     HEADER
  ====================== */
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    margin-bottom: 2.5rem;
    flex-wrap: wrap;
  }

  .page-title {
    font-size: 2.25rem;
    font-weight: 800;
    color: var(--brand);
  }

  .page-subtitle {
    color: var(--text-secondary);
    margin-bottom: 0.25rem;
  }

  .last-updated {
    font-size: 0.85rem;
    color: var(--muted);
  }

  .new-order-button {
    background: linear-gradient(135deg, #2D266C, #3d35a0);
    color: white;
    padding: 0.75rem 1.5rem;
    border-radius: 12px;
    font-weight: 700;
    text-decoration: none;
    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    transition: all 0.3s ease;
  }

  .new-order-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0,0,0,0.25);
  }

  /* =====================
     EMPTY STATE
  ====================== */
  .empty-state {
    text-align: center;
    padding: 4rem 1rem;
    background: #f8fafc;
    border-radius: 20px;
    border: 2px dashed #cbd5e0;
  }

  .empty-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
  }

  .cta-button {
    display: inline-block;
    margin-top: 1rem;
    background: #2D266C;
    color: white;
    padding: 0.75rem 1.75rem;
    border-radius: 12px;
    font-weight: 700;
    text-decoration: none;
  }

  /* =====================
     GRID
  ====================== */
  .orders-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 1.5rem;
  }

  /* =====================
     ORDER CARD
  ====================== */
  .order-card {
    background: white;
    border-radius: 20px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.08);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transition: transform 0.2s ease;
  }

  .order-card:hover {
    transform: translateY(-4px);
  }

  /* =====================
     CARD HEADER
  ====================== */
  .card-header {
    padding: 1.5rem;
    background: linear-gradient(135deg, #2D266C, #1a1a1a);
    color: white;
    display: flex;
    justify-content: space-between;
    gap: 1rem;
  }

  .order-title {
    font-size: 1.1rem;
    font-weight: 700;
  }

  .status-badge {
    padding: 0.4rem 0.9rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 700;
    color: #1a1a1a;
    background: #FBD238;
    text-transform: uppercase;
  }

  .order-price {
    font-weight: 800;
    font-size: 1.1rem;
    color: #FBD238;
    white-space: nowrap;
  }

  /* =====================
     CARD CONTENT
  ====================== */
  .card-content {
    padding: 1.5rem;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    font-size: 0.9rem;
  }

  .info-row {
    display: flex;
    gap: 0.5rem;
  }

  .info-label {
    font-weight: 700;
    color: #4a5568;
    min-width: 90px;
  }

  .info-value {
    color: #1a202c;
    font-weight: 500;
  }

  .notes {
    font-style: italic;
    color: #4a5568;
  }

  /* =====================
     ACTIONS
  ====================== */
  .card-actions {
    padding: 1.25rem;
    background: white;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: flex-end;
    align-items: center;
  }

  .cancel-button {
    background: #EF4444;
    color: white;
    border: none;
    padding: 0.6rem 1.25rem;
    border-radius: 10px;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .cancel-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .completed-badge {
    font-weight: 700;
    color: #10B981;
  }

  .cancelled-badge {
    font-weight: 700;
    color: #EF4444;
  }
    .print-receipt-button {
  background: #FBD238;
  color: #1a1a1a;
  border: none;
  padding: 0.55rem 1.25rem;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
  margin-left: 0.75rem;
}

.print-receipt-button:hover {
  opacity: 0.9;
}

`}</style>


    </div>
  );
}
