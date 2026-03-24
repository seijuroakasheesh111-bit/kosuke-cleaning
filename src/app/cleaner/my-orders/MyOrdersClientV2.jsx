"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import OrderDetailsModal from "@/app/components/OrderDetailsModal";
import { useRouter } from "next/navigation";



import {
  ListFilter,
  Loader2,
  Inbox,
  ClipboardList,
  Eye,
} from "lucide-react";

const PAGE_SIZE = 10;

export default function MyOrdersClientV2() {
  const searchParams = useSearchParams();
  const supabase = createClient();
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  // pagination
  const [page, setPage] = useState(1);

  useEffect(() => {
    const statusFromQuery = searchParams.get("status") || "";
    setFilterStatus(statusFromQuery);
    setPage(1); // reset page on filter change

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

      if (!profile || profile.role !== "cleaner") {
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
        .eq("cleaner_id", profile.id)
        .order("date", { ascending: false });

      if (statusFromQuery) {
        query = query.eq("status", statusFromQuery);
      }

      const { data } = await query;
      setOrders(data || []);
      setLoading(false);
    }

    fetchOrders();
  }, [searchParams]);

  if (!authLoaded || loading) {
    return (
      <div className="flex justify-center items-center p-12 text-gray-600">
        <Loader2 className="animate-spin mr-2" />
        Loading your orders...
      </div>
    );
  }

  /* ---------------- PAGINATION ---------------- */
  const totalPages = Math.ceil(orders.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const paginatedOrders = orders.slice(start, start + PAGE_SIZE);

  return (
    <div className="container">
      {/* HEADER */}
      <div className="header-bar">
        <div className="left">
          <ClipboardList size={28} />
          <h1>My Assigned Orders</h1>
        </div>

        <div className="right">
          <ListFilter size={18} />
          <select
            value={filterStatus}
            onChange={(e) => {
              const v = e.target.value;
              window.location.search = v ? `?status=${v}` : "";
            }}
          >
            <option value="">All</option>
            <option value="taken">Accepted</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* EMPTY STATE */}
      {orders.length === 0 ? (
        <div className="empty">
          <Inbox size={48} />
          <p>No assigned orders found.</p>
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
                    <td>
                      {o.start_time}–{o.end_time}
                    </td>
                    <td className="address">{o.address}</td>
                    <td>
                      <span className={`status ${o.status}`}>
                        {o.status.replace("_", " ")}
                      </span>
                    </td>
                    <td>{o.services?.price}</td>
                    {/* Fixed buttons */}
                    <td>
                      <div className="actions">
                        <button
                          className="view-btn"
                          onClick={() => setSelectedOrderId(o.id)}
                        >
                          <Eye size={16} />
                          View
                        </button>

                        <button
                          className="view-btn manage"
                          onClick={() => router.push(`/cleaner/order/${o.id}`)}
                        >
                          Manage
                        </button>
                      </div>

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGINATION CONTROLS */}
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

        .left {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        h1 {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--brand);
        }

        .right {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }

        select {
          padding: 0.4rem 0.6rem;
          border-radius: 8px;
          border: 1px solid var(--border-color);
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
          background: var(--bg-secondary);
          border-radius: 12px;
          overflow: hidden;
        }


        th,
        td {
          padding: 0.75rem;
          border-bottom: 1px solid var(--border-color);
          font-size: 0.9rem;
          text-align: left;
        }

        th {
          background: var(--bg-tertiary);
          font-weight: 700;
          color: var(--text-primary);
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

        .status.taken {
          background: #e0e7ff;
          color: #3730a3;
        }

        .status.in_progress {
          background: #dbeafe;
          color: #1e40af;
        }

        .status.completed {
          background: #dcfce7;
          color: #166534;
        }

        .actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 0.5rem;
          flex-direction: row;     /* force row */
          flex-wrap: nowrap;       /* prevent stacking */
        }

        .view-btn {
          display: inline-flex;    /* NOT block */
          align-items: center;
          gap: 0.25rem;
          padding: 0.4rem 0.6rem;
          border-radius: 8px;
          border: none;
          background: var(--brand);
          color: white;
          cursor: pointer;
          font-size: 0.8rem;
          white-space: nowrap;     /* prevents text wrapping */
        }

        td:last-child {
          min-width: 180px;        /* prevents squeezing */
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

      `}</style>
    </div>
  );
}
