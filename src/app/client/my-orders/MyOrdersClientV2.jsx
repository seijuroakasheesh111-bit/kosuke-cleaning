"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import OrderDetailsModal from "@/app/components/OrderDetailsModal";
import Link from "next/link";

import {
  Loader2,
  Inbox,
  Eye,
  XCircle,
  Printer,
} from "lucide-react";
import { printReceipt } from "@/utils/printReceipt";

const PAGE_SIZE = 10;

export default function MyOrdersClientV2() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  const status = searchParams.get("status") || "";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  // pagination
  const [page, setPage] = useState(1);

  useEffect(() => {
    async function fetchOrders() {
      const { data: authData, error } = await supabase.auth.getUser();
      if (error || !authData.user) {
        window.location.href = "/auth/login";
        return;
      }

      setAuthLoaded(true);

      const { data: profile } = await supabase
        .from("profiles")
        .select("id, role")
        .eq("id", authData.user.id)
        .single();

      if (!profile || profile.role !== "client") {
        window.location.href = "/auth/login";
        return;
      }

      let query = supabase
        .from("orders")
        .select(`
          id,
          date,
          start_time,
          end_time,
          address,
          status,
          services(name, price)
        `)
        .eq("client_id", profile.id)
        .order("date", { ascending: false });

      if (status) {
        if (status === "active") {
          query = query.in("status", ["pending", "taken", "in_progress"]);
        } else {
          query = query.eq("status", status);
        }
      }

      const { data } = await query;
      setOrders(data || []);
      setPage(1); // reset pagination on refetch
      setLoading(false);
    }

    fetchOrders();
  }, [status]);

  async function handleCancel(orderId) {
    if (!confirm("Cancel this order?")) return;

    setActionLoading(orderId);

    const { error } = await supabase
      .from("orders")
      .update({ status: "cancelled" })
      .eq("id", orderId);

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


  /* ---------------- PAGINATION ---------------- */
  const totalPages = Math.ceil(orders.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const paginatedOrders = orders.slice(start, start + PAGE_SIZE);

  if (!authLoaded || loading) {
    return (
      <div className="flex justify-center items-center p-12 text-gray-600">
        <Loader2 className="animate-spin mr-2" />
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="container">
      {/* HEADER */}
      <div className="header-bar">
        <h1>My Orders</h1>

        <Link href="/services" className="new-btn">
          + New Order
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="empty">
          <Inbox size={48} />
          <p>No orders found.</p>
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th>₱</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {paginatedOrders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.services?.name}</td>
                    <td>{new Date(o.date).toLocaleDateString()}</td>
                    <td>{o.start_time}–{o.end_time}</td>
                    <td className="address">{o.address}</td>
                    <td>
                      <span className={`status ${o.status}`}>
                        {o.status.replace("_", " ")}
                      </span>
                    </td>
                    <td>{o.services?.price}</td>
                    <td className="actions">
                      <button
                        className="view-btn"
                        onClick={() => setSelectedOrderId(o.id)}
                      >
                        <Eye size={16} />
                        View
                      </button>

                      {o.status === "pending" && (
                        <button
                          className="view-btn danger"
                          onClick={() => handleCancel(o.id)}
                          disabled={actionLoading === o.id}
                        >
                          <XCircle size={16} />
                          Cancel
                        </button>
                      )}

                      {o.status === "completed" && (
                        <button
                          className="view-btn"
                          onClick={() => printReceipt(o)}
                        >
                          <Printer size={16} />
                          Receipt
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="pagination">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </button>

            <span>
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}

      {selectedOrderId && (
        <OrderDetailsModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
        />
      )}

      {/* STYLES */}
      <style jsx>{`
        .container {
          max-width: 1100px;
          margin: 0 auto;
          padding: 2rem 1rem;
        }

        .header-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        h1 {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--brand);
        }

        .new-btn {
          background: var(--brand);
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 600;
        }

        .empty {
          text-align: center;
          padding: 4rem;
          color: var(--muted);
        }

        .table-wrapper {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          background: var(--card-bg);
          border-radius: 12px;
          overflow: hidden;
        }

        th,
        td {
          padding: 0.75rem;
          border-bottom: 1px solid var(--border-color);
          font-size: 0.9rem;
        }

        th {
          background: var(--bg-tertiary);
          font-weight: 700;
          text-align: left;
        }

        tr:hover {
          background: rgba(0, 0, 0, 0.03);
        }

        .address {
          max-width: 220px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .status {
          padding: 0.25rem 0.5rem;
          border-radius: 6px;
          font-weight: 600;
          text-transform: capitalize;
        }

        .status.pending {
          background: #fef3c7;
          color: #92400e;
        }

        .status.taken,
        .status.in_progress {
          background: #e0e7ff;
          color: #3730a3;
        }

        .status.completed {
          background: #dcfce7;
          color: #166534;
        }

        .status.cancelled {
          background: #fee2e2;
          color: #991b1b;
        }

        .actions {
          display: flex;
          gap: 0.4rem;
        }

        .view-btn {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.4rem 0.6rem;
          border-radius: 8px;
          border: none;
          background: var(--brand);
          color: white;
          cursor: pointer;
          font-size: 0.8rem;
        }

        .view-btn.danger {
          background: var(--brand);
        }

        .view-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .pagination {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 0.75rem;
          margin-top: 1rem;
        }

        .pagination button {
          padding: 0.35rem 0.75rem;
          border-radius: 8px;
          border: none;
          background: var(--brand);
          color: white;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
        }

        .pagination button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        /* DARK MODE TABLE FIX */
:global(:root[data-theme="dark"]) table {
  background: #1b2433;
  color: #e6ecff;
}

:global(:root[data-theme="dark"]) th {
  background: #212c3f;
  color: #cfe0ff;
}

:global(:root[data-theme="dark"]) td {
  border-bottom: 1px solid #2c3a55;
}

:global(:root[data-theme="dark"]) tr:hover {
  background: rgba(255,255,255,0.04);
}

:global(:root[data-theme="dark"]) .address {
  color: #cbd5ff;
}

:global(:root[data-theme="dark"]) .new-btn {
  background: #3f46e0;
}

:global(:root[data-theme="dark"]) .view-btn {
  background: #3f46e0;
}

      `}</style>
    </div>
  );
}
