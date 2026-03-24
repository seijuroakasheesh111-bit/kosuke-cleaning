"use client";
/**
 * Cleaner dashboard
 * Shows cleaner metrics, assigned jobs, and quick actions for cleaners.
 */
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";

export default function CleanerDashboard() {
  const supabase = createClient();
  const [stats, setStats] = useState({
    available: 0,
    taken: 0,
    in_progress: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [cleaner, setCleaner] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
  async function init() {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      alert("Please log in as a cleaner first.");
      window.location.href = "/login";
      return;
    }

    // Fetch cleaner profile from "profiles" table
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || profile.role !== "cleaner") {
      alert("Please log in as a cleaner first.");
      window.location.href = "/login";
      return;
    }

    setCleaner(profile);

    async function fetchStats() {
      const { data: myOrders, error: myError } = await supabase
        .from("orders")
        .select("status")
        .eq("cleaner_id", profile.id);

      const { data: availableOrders, error: availError } = await supabase
        .from("orders")
        .select("id")
        .is("cleaner_id", null)
        .eq("status", "pending");

      if (myError || availError) {
        console.error(myError || availError);
        return;
      }

      const taken = myOrders.filter((o) => o.status === "taken").length;
      const in_progress = myOrders.filter((o) => o.status === "in_progress").length;
      const completed = myOrders.filter((o) => o.status === "completed").length;

      setStats({
        available: availableOrders.length,
        taken,
        in_progress,
        completed,
      });
      setLastUpdated(new Date());
      setLoading(false);
    }

    fetchStats();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchStats();
    }, 30000);

    return () => clearInterval(interval);
  }

  init();
}, []);


  if (loading) return (
    <div className="loading-container">
      <div className="spinner"></div>
      <p>Loading your dashboard...</p>
      <style jsx>{`
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem;
          text-align: center;
        }
        
        .spinner {
          width: 50px;
          height: 50px;
          border: 4px solid #f3f4f6;
          border-top: 4px solid #2D266C;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="welcome-section">
          <h1 className="welcome-title">
            Welcome back, {cleaner?.name || "Cleaner"}! 👋
          </h1>
          <p className="welcome-subtitle">Here's your work overview for today</p>
          {lastUpdated && (
            <p className="last-updated">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        
        {/* <div className="header-actions">
          <button
            onClick={() => {
              localStorage.removeItem("mockUser");
              window.location.href = "/login";
            }}
            className="logout-button"
          >
            <span className="logout-icon">🚪</span>
            Log Out
          </button>
        </div> */}
      </div>

      <div className="stats-grid">
  <DashboardCard
    label="Available Orders"
    value={stats.available}
    description="Ready to accept"
    icon="🔄"
    color="#2D266C"
    gradient="from-blue-500 to-purple-600"
    href="/cleaner/orders"
  />
  <DashboardCard
    label="Accepted Orders"
    value={stats.taken}
    description="Waiting to start"
    icon="✅"
    color="#FBD238"
    gradient="from-yellow-400 to-yellow-500"
    href="/cleaner/my-orders?status=taken"
  />
  <DashboardCard
    label="In Progress"
    value={stats.in_progress}
    description="Currently working"
    icon="🚀"
    color="#3B82F6"
    gradient="from-blue-400 to-blue-600"
    href="/cleaner/my-orders?status=in_progress"
  />
  <DashboardCard
    label="Completed"
    value={stats.completed}
    description="Finished jobs"
    icon="🏆"
    color="#10B981"
    gradient="from-green-400 to-green-600"
    href="/cleaner/my-orders?status=completed"
  />
</div>


      <div className="quick-actions">
        <h2 className="actions-title">Quick Actions</h2>
        <div className="actions-grid">
          <Link href="/cleaner/orders" className="action-card available">
            <div className="action-icon">🔍</div>
            <div className="action-content">
              <h3>Find New Orders</h3>
              <p>Browse available cleaning jobs</p>
            </div>
            <div className="action-arrow">→</div>
          </Link>
          
          <Link href="/cleaner/my-orders" className="action-card my-orders">
            <div className="action-icon">📋</div>
            <div className="action-content">
              <h3>My Orders</h3>
              <p>Manage your accepted jobs</p>
            </div>
            <div className="action-arrow">→</div>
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

        .welcome-section {
          flex: 1;
        }

        .welcome-title {
          font-size: 2.5rem;
          font-weight: 800;
          color: #2D266C;
          margin: 0 0 0.5rem 0;
          background: linear-gradient(135deg, #2D266C, #1a1a1a);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1.2;
        }

        .welcome-subtitle {
          font-size: 1.125rem;
          color: #666;
          margin: 0 0 0.5rem 0;
        }

        .last-updated {
          font-size: 0.875rem;
          color: #888;
          margin: 0;
        }

        .header-actions {
          flex-shrink: 0;
        }

        .logout-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(45, 38, 108, 0.1);
          color: #2D266C;
          border: 1px solid rgba(45, 38, 108, 0.2);
          padding: 0.75rem 1.25rem;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .logout-button:hover {
          background: rgba(45, 38, 108, 0.2);
          transform: translateY(-1px);
        }

        .logout-icon {
          font-size: 1.125rem;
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
          color: #2D266C;
          margin: 0 0 1.5rem 0;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        .action-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          background: white;
          border: 2px solid #f0f0f0;
          border-radius: 16px;
          padding: 1.5rem;
          text-decoration: none;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          position: relative;
          overflow: hidden;
        }

        .action-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #2D266C, #FBD238);
          transform: scaleX(0);
          transition: transform 0.3s ease;
        }

        .action-card:hover {
          transform: translateY(-4px);
          border-color: #2D266C;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
        }

        .action-card:hover::before {
          transform: scaleX(1);
        }

        .action-card.available:hover {
          border-color: #2D266C;
        }

        .action-card.my-orders:hover {
          border-color: #FBD238;
        }

        .action-icon {
          font-size: 2rem;
          flex-shrink: 0;
        }

        .action-content {
          flex: 1;
        }

        .action-content h3 {
          font-size: 1.125rem;
          font-weight: 700;
          color: #2D266C;
          margin: 0 0 0.25rem 0;
        }

        .action-content p {
          font-size: 0.9rem;
          color: #666;
          margin: 0;
        }

        .action-arrow {
          color: #2D266C;
          font-size: 1.25rem;
          font-weight: 700;
          transition: transform 0.3s ease;
        }

        .action-card:hover .action-arrow {
          transform: translateX(4px);
          color: #FBD238;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .dashboard-container {
            padding: 1rem;
          }

          .dashboard-header {
            flex-direction: column;
            align-items: stretch;
            gap: 1rem;
            margin-bottom: 2rem;
          }

          .welcome-title {
            font-size: 2rem;
          }

          .stats-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .actions-grid {
            grid-template-columns: 1fr;
          }

          .action-card {
            padding: 1.25rem;
          }
        }

        @media (max-width: 480px) {
          .welcome-title {
            font-size: 1.75rem;
          }

          .action-card {
            padding: 1rem;
          }

          .action-icon {
            font-size: 1.5rem;
          }
        }

        /* Reduced motion for accessibility */
        @media (prefers-reduced-motion: reduce) {
          .logout-button, .action-card, .action-arrow {
            transition: none;
          }
          
          .logout-button:hover, .action-card:hover {
            transform: none;
          }
          
          .action-card:hover .action-arrow {
            transform: none;
          }
        }
      `}</style>
    </div>
  );
}

function DashboardCard({ label, value, description, icon, color, gradient, href }) {
  return (
    <Link href={href} className="stat-card-link">
      <div className="stat-card">
        <div className="card-header">
          <div className="stat-icon" style={{ backgroundColor: color }}>
            {icon}
          </div>
          <div className="stat-value">{value}</div>
        </div>
        <div className="card-content">
          <h3 className="stat-label">{label}</h3>
          <p className="stat-description">{description}</p>
        </div>
        <div className="card-hover">
          View Details →
        </div>
      </div>

      <style jsx>{`
        .stat-card-link {
          text-decoration: none;
          display: block;
        }

        .stat-card {
          background: white;
          border: 2px solid #f0f0f0;
          border-radius: 20px;
          padding: 1.5rem;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          position: relative;
          overflow: hidden;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #2D266C, #FBD238);
          transform: scaleX(0);
          transition: transform 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-8px);
          border-color: ${color};
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }

        .stat-card:hover::before {
          transform: scaleX(1);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          transition: transform 0.3s ease;
        }

        .stat-card:hover .stat-icon {
          transform: scale(1.1);
        }

        .stat-value {
          font-size: 3rem;
          font-weight: 800;
          color: ${color};
          line-height: 1;
        }

        .card-content {
          flex: 1;
        }

        .stat-label {
          font-size: 1.125rem;
          font-weight: 700;
          color: #2D266C;
          margin: 0 0 0.5rem 0;
        }

        .stat-description {
          font-size: 0.9rem;
          color: #666;
          margin: 0;
          line-height: 1.4;
        }

        .card-hover {
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid #f0f0f0;
          color: #2D266C;
          font-weight: 600;
          font-size: 0.875rem;
          transition: all 0.3s ease;
          opacity: 0;
          transform: translateY(10px);
        }

        .stat-card:hover .card-hover {
          opacity: 1;
          transform: translateY(0);
          color: #FBD238;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .stat-card {
            padding: 1.25rem;
          }

          .stat-value {
            font-size: 2.5rem;
          }

          .stat-icon {
            width: 50px;
            height: 50px;
            font-size: 1.25rem;
          }
        }
      `}</style>
    </Link>
  );
}