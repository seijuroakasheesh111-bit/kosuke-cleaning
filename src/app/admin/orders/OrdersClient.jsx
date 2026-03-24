"use client";
/**
 * Admin Orders Client Component (V2 – Table + Stable Actions + Modal + Pagination)
 */
import { useState, useEffect, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";
import { useSearchParams } from "next/navigation";
import OrderDetailsModal from "@/app/components/OrderDetailsModal";

import {
  ClipboardList,
  Search,
  Eye,
  XCircle,
  CheckCircle,
  FileQuestion,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PAGE_SIZE = 10;

export default function OrdersClient() {
  const supabase = createClient();
  const searchParams = useSearchParams();

  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [page, setPage] = useState(1);
  const [confirmModal, setConfirmModal] = useState(null);

  const statusFilter = searchParams.get("status");

  /* ---------------- FETCH ORDERS ---------------- */
  const fetchOrders = async (status = null) => {
  setLoading(true);
  try {
    let q = supabase
      .from("orders")
      .select(`
        id,
        date,
        start_time,
        end_time,
        address,
        status,
        created_at,
        profiles:profiles!orders_client_id_fkey(full_name),
        cleaner:profiles!orders_cleaner_id_fkey(full_name),
        services(name, price)
      `)
      .order("created_at", { ascending: false });

    if (status) q = q.eq("status", status);

    const { data, error } = await q;
    if (error) throw error;

    setOrders(data || []);
    setPage(1);
  } catch (err) {
    console.error(err);
  }
  setLoading(false);
};

  useEffect(() => {
    fetchOrders(searchTerm, statusFilter);
  }, [statusFilter]);

  const filteredOrders = useMemo(() => {
  if (!searchTerm) return orders;

  const lower = searchTerm.toLowerCase();

  return orders.filter(
    (o) =>
      o.id.toString().includes(lower) ||
      o.profiles?.full_name?.toLowerCase().includes(lower) ||
      o.cleaner?.full_name?.toLowerCase().includes(lower)
  );
}, [orders, searchTerm]);


  /* ---------------- PAGINATION ---------------- */
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));

  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, page]);


  /* ---------------- ACTIONS ---------------- */
  const runAction = async (id, status) => {
  setActionLoading(id);
  await supabase.from("orders").update({ status }).eq("id", id);
  await fetchOrders(statusFilter);
  setActionLoading(null);
};

const confirmCancel = (id) => {
  setConfirmModal({
    id,
    action: "cancel",
    title: "Cancel Order",
    message: "Are you sure you want to cancel this order?",
    confirmText: "Yes, Cancel",
    onConfirm: () => runAction(id, "cancelled"),
  });
};

const confirmComplete = (id) => {
  setConfirmModal({
    id,
    action: "complete",
    title: "Complete Order",
    message: "Mark this order as completed?",
    confirmText: "Yes, Complete",
    onConfirm: () => runAction(id, "completed"),
  });
};


  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOrders(searchTerm, statusFilter);
  };

  /* ---------------- RENDER ---------------- */
  return (
    <div className="container">
      {/* HEADER */}
      <div className="page-header">
        <ClipboardList size={28} />
        <h1>Admin Orders</h1>
      </div>

      {/* SEARCH */}
      <form onSubmit={handleSearchSubmit} className="search">
        <input
          placeholder="Search by order ID, client, or cleaner"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button type="submit">
          <Search size={16} />
          Search
        </button>
      </form>

      {loading ? (
        <div className="loading">
          <Loader2 className="animate-spin" />
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="empty">
          <FileQuestion size={48} />
          <p>No orders found</p>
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
                  <th>Client</th>
                  <th>Cleaner</th>
                  <th>Status</th>
                  <th>₱</th>
                  <th className="actions-col"></th>
                </tr>
              </thead>

              <tbody>
                {paginatedOrders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.services?.name}</td>
                    <td>{new Date(o.date).toLocaleDateString()}</td>
                    <td>{o.start_time}–{o.end_time}</td>
                    <td>{o.profiles?.full_name || "—"}</td>
                    <td>{o.cleaner?.full_name || "Unassigned"}</td>
                    <td>
                      <span className={`status ${o.status}`}>
                        {o.status.replace("_", " ")}
                      </span>
                    </td>
                    <td>{o.services?.price}</td>

                    <td className="actions actions-col">
  {/* VIEW */}
  <button
    className="action-btn"
    onClick={() => setSelectedOrderId(o.id)}
  >
    <Eye size={14} />
    View
  </button>

  {/* CANCEL */}
  {!["completed", "cancelled"].includes(o.status) ? (
    <button
      className="action-btn"
      disabled={actionLoading === o.id}
      onClick={() => confirmCancel(o.id)}
    >
      <XCircle size={14} />
      Cancel
    </button>
  ) : (
    <button className="action-btn placeholder" disabled>
      <XCircle size={14} />
      Cancel
    </button>
  )}

  {/* COMPLETE */}
  {["taken", "in_progress"].includes(o.status) ? (
    <button
      className="action-btn"
      disabled={actionLoading === o.id}
      onClick={() => confirmComplete(o.id)}
    >
      <CheckCircle size={14} />
      Complete
    </button>
  ) : (
    <button className="action-btn placeholder" disabled>
      <CheckCircle size={14} />
      Complete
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
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft size={16} />
              Prev
            </button>

            <span>
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}

      {/* MODAL */}
      {selectedOrderId && (
        <OrderDetailsModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
        />
      )}

      {/* STYLES */}

      {confirmModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{confirmModal.title}</h3>
            <p>{confirmModal.message}</p>

            <div className="modal-actions">
              <button
                className="cancel"
                onClick={() => setConfirmModal(null)}
              >
                Cancel
              </button>

              <button
                className="confirm"
                onClick={async () => {
                  await confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
              >
                {confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 1rem;
          overflow-x: hidden;
        }

        .page-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
        }

        .modal-overlay{
          position:fixed;
          inset:0;
          background:rgba(0,0,0,.45);
          display:flex;
          align-items:center;
          justify-content:center;
          z-index:999;
        }

        .modal{
          background:white;
          padding:2rem;
          border-radius:16px;
          width:320px;
          text-align:center;
          box-shadow:0 20px 60px rgba(0,0,0,.25);
        }

        .modal h3{
          margin:0 0 .5rem 0;
          color:#2d266c;
        }

        .modal p{
          margin-bottom:1.25rem;
        }

        .modal-actions{
          display:flex;
          gap:.75rem;
        }

        .modal-actions button{
          flex:1;
          padding:.6rem;
          border:none;
          border-radius:10px;
          font-weight:700;
          cursor:pointer;
        }

        .cancel{
          background:#eee;
        }

        .confirm{
          background:#2d266c;
          color:white;
        }


        h1 {
          font-size: 1.6rem;
          font-weight: 700;
          color: var(--brand);
        }

        .search {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          max-width: 480px;
        }

        .search input {
          flex: 1;
          padding: 0.5rem 0.7rem;
          border-radius: 8px;
          border: 1px solid var(--border-color);
        }

        .search button {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.5rem 0.9rem;
          border-radius: 8px;
          border: none;
          background: #2d266c;
          color: white;
          font-weight: 600;
        }

        .table-wrapper {
          overflow-x: auto;
          border-radius: 12px;
          border: 1px solid var(--border-color);
          background: var(--bg-secondary);
        }

        table {
          width: 100%;
          border-collapse: collapse;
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

        .actions-col {
          min-width: 260px;
          white-space: nowrap;
        }

        .actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.4rem;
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
        }

        .action-btn.placeholder {
          pointer-events: none;
          opacity: 0.4;
        }

        .pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 1rem;
          margin-top: 1.25rem;
        }

        .pagination button {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.4rem 0.8rem;
          border-radius: 8px;
          border: none;
          background: #2d266c;
          color: white;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .pagination button:disabled {
          opacity: 0.4;
        }

        .loading,
        .empty {
          text-align: center;
          padding: 4rem;
          color: var(--muted);
        }
      `}</style>
    </div>
  );
}
