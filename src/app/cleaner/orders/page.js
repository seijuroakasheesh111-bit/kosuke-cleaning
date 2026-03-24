"use client";
/**
 * Cleaner Orders Page (V2 – Table + Modal + Pagination)
 * Displays only available (unbooked) orders that do not conflict
 * with the current cleaner’s schedule.
 */
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import OrderDetailsModal from "@/app/components/OrderDetailsModal";

import {
  Loader2,
  Inbox,
  Eye,
  CheckCircle,
} from "lucide-react";

/* ---------------- TIME HELPERS ---------------- */
function toMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function overlaps(startA, endA, startB, endB) {
  return (
    toMinutes(startA) < toMinutes(endB) &&
    toMinutes(endA) > toMinutes(startB)
  );
}

const PAGE_SIZE = 10;

export default function CleanerOrdersPage() {
  const supabase = createClient();

  const [orders, setOrders] = useState([]);
  const [cleaner, setCleaner] = useState(null);
  const [myBookings, setMyBookings] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  // pagination
  const [page, setPage] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmOrderId, setConfirmOrderId] = useState(null);

  /* ---------------- MY BOOKINGS ---------------- */
  async function fetchMyBookings(cleanerId) {
    const { data, error } = await supabase
      .from("orders")
      .select("id, date, start_time, end_time")
      .eq("cleaner_id", cleanerId)
      .in("status", ["taken", "in_progress"]);

    if (error) {
      console.error(error);
      return [];
    }

    setMyBookings(data || []);
    return data || [];
  }

  /* ---------------- INIT ---------------- */
  useEffect(() => {
    async function init() {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        window.location.href = "/auth/login";
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("id, role")
        .eq("id", data.user.id)
        .single();

      if (!profile || profile.role !== "cleaner") {
        window.location.href = "/auth/login";
        return;
      }

      setCleaner(profile);
      await fetchMyBookings(profile.id);
      setLoading(false);
    }

    init();
  }, []);

  /* ---------------- FETCH AVAILABLE ORDERS ---------------- */
  useEffect(() => {
    if (!cleaner) return;

    async function fetchOrders() {
      const { data, error } = await supabase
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
        .is("cleaner_id", null)
        .eq("status", "pending")
        .order("date", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) return;

      const available = (data || []).filter((o) => {

  // Skip invalid legacy rows
  if (!o.start_time || !o.end_time) return false;

  const start = toMinutes(o.start_time);
  const end = toMinutes(o.end_time);

  // Working hours validation
  if (start < 540 || end > 1020 || end <= start) return false;

  // Conflict check
  return !myBookings.some(
    (b) =>
      b.date === o.date &&
      overlaps(o.start_time, o.end_time, b.start_time, b.end_time)
  );
});

      setOrders(available);
      setPage(1); // reset pagination when list changes
    }

    fetchOrders();
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, [cleaner, myBookings]);

  /* ---------------- ACCEPT ORDER ---------------- */
  async function handleAccept(orderId) {
    setActionLoading(orderId);

    const { error } = await supabase.rpc("accept_order_safely", {
      p_order_id: orderId,
      p_cleaner_id: cleaner.id,
    });

    if (error) {
      alert(error.message);
      setActionLoading(null);
      return;
    }

    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    await fetchMyBookings(cleaner.id);
    setActionLoading(null);
  }

  async function confirmAccept() {
  if (!confirmOrderId) return;

  await handleAccept(confirmOrderId);

  setConfirmOpen(false);
  setConfirmOrderId(null);
}

  /* ---------------- PAGINATION ---------------- */
  const totalPages = Math.ceil(orders.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const paginatedOrders = orders.slice(start, start + PAGE_SIZE);

  /* ---------------- RENDER ---------------- */
  if (loading) {
    return (
      <div className="loading">
        <Loader2 className="animate-spin" />
        Loading available orders...
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Available Orders</h1>

      {orders.length === 0 ? (
        <div className="empty">
          <Inbox size={48} />
          <p>No available orders right now</p>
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
    <th>₱</th>
    <th className="actions-col"></th>
  </tr>
</thead>

              <tbody>
                {paginatedOrders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.services?.name}</td>
                    <td>{new Date(o.date).toLocaleDateString()}</td>
                    <td>
{(() => {
  if (!o.start_time || !o.end_time) return "—";
  const format = (t) => t.split(":").slice(0,2).join(":");
  return `${format(o.start_time)} – ${format(o.end_time)}`;
})()}
</td>
                    <td className="address">{o.address}</td>
                    <td>{o.services?.price}</td>

                    <td className="actions actions-col">
                      <button
                        className="action-btn"
                        onClick={() => setSelectedOrderId(o.id)}
                      >
                        <Eye size={14} />
                        View
                      </button>

                      <button
  className="action-btn"
  disabled={actionLoading === o.id}
  onClick={() => {
    setConfirmOrderId(o.id);
    setConfirmOpen(true);
  }}
>
                        <CheckCircle size={14} />
                        Accept
                      </button>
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
      {confirmOpen && (
  <div className="confirm-overlay">
    <div className="confirm-modal">
      <h3>Accept Order</h3>
      <p>Are you sure you want to accept this order?</p>

      <div className="confirm-actions">
        <button
          className="cancel-btn"
          onClick={() => {
            setConfirmOpen(false);
            setConfirmOrderId(null);
          }}
        >
          Cancel
        </button>

        <button
          className="confirm-btn"
          onClick={confirmAccept}
        >
          Accept Order
        </button>
      </div>
    </div>
  </div>
)}

      {/* ---------------- STYLES ---------------- */}
      <style jsx>{`
        .container {
          max-width: 1100px;
          margin: 0 auto;
          padding: 2rem 1rem;
        }

        h1 {
          font-size: 1.6rem;
          font-weight: 700;
          color: var(--brand);
          margin-bottom: 1.25rem;
        }

        .loading,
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
          background: var(--bg-secondary);
          border-radius: 12px;
          overflow: hidden;
        }


        th,
        td {
          padding: 0.75rem;
          border-bottom: 1px solid var(--border-color);
          font-size: 0.9rem;
          vertical-align: middle;
        }

        th {
          background: var(--bg-tertiary);
          font-weight: 700;
          text-align: left;
          color: var(--text-primary);
        }

        th,
td {
  padding: 0.65rem 0.75rem;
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

        .actions-col {
          width: 180px;
        }

        .actions {
          display: flex;
          justify-content: flex-end;
          align-items: center; /* ← important */
          gap: 0.4rem;
          height: 100%;
        }

        .action-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.35rem 0.6rem;
          border-radius: 8px;
          border: none;
          background: #2d266c;
          color: white;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          justify-content: center; /* add this */
          line-height: 1;          /* add this */
        }

        .action-btn:disabled {
          opacity: 0.5;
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

        :global(:root[data-theme="dark"]) table {
          background: #141922;
        }

        :global(:root[data-theme="dark"]) th {
          background: #1b2230;
        }

        :global(:root[data-theme="dark"]) tr:hover {
          background: rgba(255,255,255,0.04);
        }

        .confirm-overlay{
  position:fixed;
  inset:0;
  background:rgba(0,0,0,.45);
  display:flex;
  align-items:center;
  justify-content:center;
  z-index:1000;
}

.confirm-modal{
  background:white;
  padding:1.5rem;
  border-radius:12px;
  width:320px;
  text-align:center;
  box-shadow:0 20px 40px rgba(0,0,0,.2);
}

.confirm-actions{
  display:flex;
  gap:10px;
  margin-top:1rem;
}

.cancel-btn{
  flex:1;
  padding:.6rem;
  border:none;
  background:#ef4444;
  border-radius:6px;
  cursor:pointer;
}

.confirm-btn{
  flex:1;
  padding:.6rem;
  border:none;
  background:#2d266c;
  color:white;
  border-radius:6px;
  cursor:pointer;
}

      `}</style>
    </div>
  );
}
