"use client";
/**
 * Client dashboard
 * Shows client-specific information and quick access to orders and profile.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

import { 
  ListTodo, 
  Trophy, 
  XCircle, 
  FilePlus, 
  ClipboardList, 
  ChevronRight,
  Hand
} from "lucide-react";


export default function ClientDashboard() {
  const supabase = createClient();
  const router = useRouter();

  const [client, setClient] = useState(null);
  const [stats, setStats] = useState({ active: 0, completed: 0, cancelled: 0 });
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    async function fetchUserAndOrders() {
      // 1️⃣ Get logged-in user from Supabase Auth
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.push("/login");
        return;
      }

      // 2️⃣ Fetch profile from 'profiles' table using user.id
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileError || !profile || profile.role !== "client") {
        alert("Access denied. Clients only.");
        router.push("auth/login");
        return;
      }

      setClient(profile);

      // 3️⃣ Fetch client’s orders using profile.id
      const { data: orders, error: ordersError } = await supabase
        .from("orders")
        .select("status")
        .eq("client_id", profile.id);

      if (ordersError) {
        console.error("Error fetching orders:", ordersError);
        setLoading(false);
        return;
      }

      // 4️⃣ Count orders by status
      const active = orders.filter(
        (o) =>
          o.status === "pending" ||
          o.status === "taken" ||
          o.status === "in_progress"
      ).length;

      const completed = orders.filter((o) => o.status === "completed").length;
      const cancelled = orders.filter((o) => o.status === "cancelled").length;

      setStats({ active, completed, cancelled });
      setLastUpdated(new Date());
      setLoading(false);
    }

    fetchUserAndOrders();

    // Refresh every 30 seconds
    const interval = setInterval(fetchUserAndOrders, 30000);
    return () => clearInterval(interval);
  }, [supabase, router]);

  // Logout
  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: "3rem" }}>
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
        <style jsx>{`
          .spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #f3f4f6;
            border-top: 4px solid #2d266c;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 1rem auto;
          }
          @keyframes spin {
            0% {
              transform: rotate(0deg);
            }
            100% {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    );
  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1 className="welcome-title">
            Welcome, {client?.full_name}! <Hand size={28} strokeWidth={1.5} />
          </h1>

          <p className="welcome-subtitle">
            Manage your orders and track their progress.
          </p>
          {lastUpdated && (
            <p className="last-updated">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
      </header>

      <div className="stats-grid">
        <DashboardCard
          label="Active Orders"
          value={stats.active}
          description="Pending or in progress"
          icon={<ListTodo size={28} color="white" />}
          color="#2d266c"
          href="/client/my-orders?status=active"
        />

        <DashboardCard
          label="Completed Orders"
          value={stats.completed}
          description="All finished orders"
          icon={<Trophy size={28} color="white" />}
          color="#2d266c"
          href="/client/my-orders?status=completed"
        />

        <DashboardCard
          label="Cancelled Orders"
          value={stats.cancelled}
          description="Cancelled or failed requests"
          icon={<XCircle size={28} color="white" />}
          color="#2d266c"
          href="/client/my-orders?status=cancelled"
        />

      </div>

      <div className="quick-actions">
        <h2 className="actions-title">Quick Actions</h2>
        <div className="actions-grid">
          <Link href="/services" className="action-card create">
            <div className="action-icon">
              <FilePlus size={32} />
            </div>

            <div className="action-content">
              <h3>Create New Order</h3>
            </div>
            <div className="action-arrow">
              <ChevronRight size={20} />
            </div>

          </Link>

          <Link href="/client/my-orders" className="action-card my-orders">
            <div className="action-icon">
              <ClipboardList size={32} />
            </div>

            <div className="action-content">
              <h3>View My Orders</h3>
              <p>Track progress and manage active requests</p>
            </div>
            <div className="action-arrow">
              <ChevronRight size={20} />
            </div>

          </Link>
        </div>
      </div>

      <style jsx>{`
        .dashboard-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 1rem;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 3rem;
          gap: 2rem;
        }

        .welcome-title {
          font-size: 2.25rem;
          font-weight: 800;
          color: var(--brand);
          margin-bottom: 0.5rem;
        }

        .welcome-subtitle {
          color: var(--text-secondary);
          margin-bottom: 0.25rem;
        }

        .last-updated {
          font-size: 0.875rem;
          color: var(--muted);
        }

        .logout-button {
          background: rgba(45, 38, 108, 0.1);
          border: 1px solid rgba(45, 38, 108, 0.2);
          color: #2d266c;
          padding: 0.75rem 1.25rem;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .logout-button:hover {
          background: rgba(45, 38, 108, 0.2);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
          margin-bottom: 3rem;
        }

        .quick-actions {
          margin-top: 2rem;
        }

        .actions-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #2d266c;
          margin-bottom: 1.5rem;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        :global(.action-card) {
  all: unset;

  display: flex;
  align-items: center;
  gap: 1rem;

  background: var(--bg-secondary);
  border: 2px solid var(--border-color);
  border-radius: 16px;
  padding: 1.5rem;

  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);

  font-family: inherit;
}

:global(.action-card:hover) {
  transform: translateY(-4px);
  border-color: var(--brand);
}

:global(.action-icon) {
  font-size: 2rem;
}

:global(.action-arrow) {
  margin-left: auto;
  color: var(--brand);
  transition: transform 0.3s ease;
}

:global(.action-card:hover .action-arrow) {
  transform: translateX(4px);
}

      `}</style>
    </div>
  );
}

function DashboardCard({ label, value, description, icon, color, href }) {
  return (
    <Link href={href} className="stat-card-link">
      <div className="stat-card">
        <div className="stat-icon" style={{ backgroundColor: color }}>
          {icon}
        </div>
        <div className="stat-content">
          <h3>{label}</h3>
          <p className="value">{value}</p>
          <p className="description">{description}</p>
        </div>
      </div>

      <style jsx>{`
        .stat-card-link {
          text-decoration: none;
          color: inherit;
        }

        .stat-card {
          background: white;
          border: 2px solid #f0f0f0;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          display: flex;
          align-items: center;
          gap: 1rem;
          transition: all 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-6px);
          border-color: ${color};
        }

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          color: white;
          flex-shrink: 0;
        }

        .value {
          font-size: 2rem;
          font-weight: 700;
          margin: 0.25rem 0;
          color: ${color};
        }

        .description {
          font-size: 0.9rem;
          color: #666;
        }
      `}</style>
    </Link>
  );
}
