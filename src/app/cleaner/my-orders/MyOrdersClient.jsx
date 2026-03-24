"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import OrderCard from "@/app/components/OrderCard";

import { ListFilter, Loader2, Inbox, ClipboardList } from "lucide-react";

export default function MyOrdersClient() {
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    const statusFromQuery = searchParams.get("status") || "";
    setFilterStatus(statusFromQuery);

    async function fetchOrders() {
      /** STEP 1 — Wait for Supabase session */
      const authRes = await supabase.auth.getUser();

      if (authRes.error) {
        window.location.href = "/auth/login";
        return;
      }

      const user = authRes.data.user;

      if (!user) {
        // Auth hydration still in progress → do NOT redirect
        setAuthLoaded(false);
        return;
      }

      setAuthLoaded(true);

      /** STEP 2 — Fetch profile to confirm role */
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (!profile || profile.role !== "cleaner") {
        window.location.href = "/auth/login";
        return;
      }

      /** STEP 3 — Fetch orders INCLUDING service price */
      let query = supabase
        .from("orders")
        .select(`
          *,
          services(*)
        `)
        .eq("cleaner_id", profile.id)
        .order("created_at", { ascending: false });

      if (statusFromQuery) query = query.eq("status", statusFromQuery);

      const { data } = await query;
      setOrders(data || []);
      setLoading(false);
    }

    fetchOrders();
  }, [searchParams]);

  /** Still hydrating Supabase auth session */
  if (!authLoaded) {
    return (
      <div className="flex justify-center items-center p-12 text-gray-600">
        <Loader2 className="animate-spin mr-2" />
        Checking your session...
      </div>
    );
  }

  /** Loading orders */
  if (loading) {
    return (
      <div className="flex justify-center items-center p-12 text-gray-600">
        <Loader2 className="animate-spin mr-2" />
        Loading your orders...
      </div>
    );
  }

  return (
  <div className="w-full flex justify-center px-4 py-6">
    <div className="content w-full max-w-4xl">

      {/* ==== HEADER BAR ==== */}
      <div className="header-bar mb-6">
        <div className="left">
          <ClipboardList size={30} className="text-purple-700 flex-shrink-0" />
          <h1 className="title">My Assigned Orders</h1>
        </div>

        <div className="right">
          <ListFilter size={20} className="text-gray-700 filter-icon" />

          <select
            value={filterStatus}
            onChange={(e) => {
              const v = e.target.value;
              window.location.search = v ? `?status=${v}` : "";
            }}
            className="filter-select"
          >
            <option value="">All</option>
            <option value="taken">Accepted</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* ==== EMPTY STATE / ORDERS GRID ==== */}
      {orders.length === 0 ? (
        <div className="text-center p-12 text-gray-500">
          <Inbox size={48} className="mx-auto mb-4 opacity-60" />
          <p>No assigned orders found.</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} showActions={false} />
          ))}
        </div>
      )}

      {/* ==== STYLES ==== */}
      <style jsx>{`
        /* Header layout */
        .header-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .left {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          flex-shrink: 0;
        }

        .title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #2d266c;
          white-space: nowrap;
        }

        .right {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-shrink: 0;
        }

        .filter-icon {
          display: none;
        }

        .filter-select {
          padding: 0.5rem 0.75rem;
          border-radius: 8px;
          border: 1px solid #ccc;
        }

        @media (max-width: 640px) {
          .filter-icon {
            display: block;
          }
          .title {
            font-size: 1.25rem;
          }
        }

        /* Cards Grid */
  .orders-list {
    display: grid;
    grid-template-columns: 1fr; /* mobile = 1 column */
    gap: 1.25rem;
    padding-bottom: 2rem;
  }

  /* Tablet & Desktop: exactly 2 columns */
  @media (min-width: 768px) {
    .orders-list {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  /* Ensure card itself does not stretch weirdly */
  :global(.order-card) {
    width: 100% !important;
    max-width: 420px !important;
    margin-left: auto;
    margin-right: auto;
  }
      `}</style>
    </div>
  </div>
);
}