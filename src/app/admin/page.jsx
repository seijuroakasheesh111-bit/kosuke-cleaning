"use client";
/**
 * Admin dashboard
 * Shows administrative metrics and provides management interfaces for orders and services.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { fetchMonthlyReport } from "@/utils/adminReports";

import {
  BarChart3,
  Hourglass,
  CheckCircle,
  Eye,
  EyeOff,
  Trophy,
  XCircle,
  ClipboardList,
  Settings,
  ChevronRight,
  DatabaseBackup,
  DatabaseZap,
  UserPlus,
} from "lucide-react";
import GenerateReportForm from "../components/GenerateReportForm";


export default function AdminDashboardPage() {
  const supabase = createClient();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    cancelled: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showCleanerPassword, setShowCleanerPassword] = useState(false);

  const now = new Date();

  const [reportYear, setReportYear] = useState(now.getFullYear());
  const [reportMonth, setReportMonth] = useState(now.getMonth() + 1);

  const [showCleanerModal, setShowCleanerModal] = useState(false);
  const [newCleaner, setNewCleaner] = useState({
    email: "",
    password: "",
    full_name: "",
  });
  const [creatingCleaner, setCreatingCleaner] = useState(false);
  const [cleanerError, setCleanerError] = useState("");

  async function fetchStats() {
    const { data, error } = await supabase.from("orders").select("status");

    if (error) {
      console.error(error);
      return;
    }

    const newStats = {
      total: data.length,
      pending: 0,
      accepted: 0,
      cancelled: 0,
      completed: 0,
    };
    data.forEach((order) => {
      if (newStats[order.status] !== undefined) newStats[order.status]++;
    });

    setStats(newStats);
    setLastUpdated(new Date());
    setLoading(false);
  }

  useEffect(() => {
  async function checkAdminAccess() {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      alert("You must be logged in to access the admin dashboard.");
      window.location.href = "/auth/login";
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || profile.role !== "admin") {
      alert("Access denied. Only admins can view this page.");
      window.location.href = "/auth/login";
      return;
    }

    // ✅ Passed admin check
    setAuthChecked(true);
  }

  checkAdminAccess();
}, []);


  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading || !authChecked)
    return (
      <div style={{ textAlign: "center", padding: "3rem" }}>
        <div className="spinner"></div>
        <p>Loading admin dashboard...</p>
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

    async function handleBackup() {
  if (!confirm("Create a full database backup?")) return;

  const tables = [
    "order_history",
    "orders",
    "profiles",
    "services",
    "users",
  ];

  const backup = {
    meta: {
      created_at: new Date().toISOString(),
      app: "Cleaning Services App",
      version: "1.0",
    },
    tables: {},
  };

  for (const table of tables) {
    const { data, error } = await supabase.from(table).select("*");

    if (error) {
      console.error(error);
      alert(`❌ Failed to backup table: ${table}`);
      return;
    }

    backup.tables[table] = data;
  }

  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = `supabase-backup-${new Date()
    .toISOString()
    .replace(/[:.]/g, "-")}.json`;

  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);

  alert("✅ Backup completed and downloaded.");
}

async function createCleaner() {
  setCreatingCleaner(true);
  setCleanerError("");

  const res = await fetch("/api/admin/create-cleaner", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newCleaner),
  });

  const data = await res.json();
  setCreatingCleaner(false);

  if (!res.ok) {
    setCleanerError(data.error);
    return;
  }

  setShowCleanerModal(false);
  setNewCleaner({ email: "", password: "", full_name: "" });
  alert("Cleaner account created.");
}

async function handleRestore(file) {
  try {
    const text = await file.text();
    const backup = JSON.parse(text);

    if (!backup.tables || typeof backup.tables !== "object") {
      alert("Invalid backup file.");
      return;
    }

    if (
      !confirm(
        "⚠️ This will restore database data.\n\n" +
          "Existing rows may be overwritten.\n\n" +
          "Continue?"
      )
    ) {
      return;
    }

    // 🔥 CALL API ROUTE INSTEAD OF DIRECT UPSERT
    const res = await fetch("/api/admin/restore", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        role: "admin", // ✅ REQUIRED
        tables: backup.tables,
      }),
    });

    const result = await res.json();

    if (!res.ok) {
      console.error(result);
      alert(`❌ Restore failed: ${result.error}`);
      return;
    }

    alert("✅ Restore completed successfully.");
  } catch (err) {
    console.error(err);
    alert("❌ Failed to restore backup.");
  }
}


  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1 className="welcome-title">
            <BarChart3 size={28} strokeWidth={2} style={{ marginRight: "8px" }} />
            Admin Dashboard
          </h1>

          <p className="welcome-subtitle">
            Overview of all cleaning orders and system status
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
          label="Total Orders"
          value={stats.total}
          description="All orders in the system"
          icon={<BarChart3 size={28} color="white" />}
          color="#2D266C"
          href="/admin/orders"
        />

        <DashboardCard
          label="Pending Orders"
          value={stats.pending}
          description="Waiting for cleaner acceptance"
          icon={<Hourglass size={28} color="white" />}
          color="#2D266C"
          href="/admin/orders?status=pending"
        />

        <DashboardCard
          label="Accepted Orders"
          value={stats.accepted}
          description="Taken by cleaners"
          icon={<CheckCircle size={28} color="white" />}
          color="#2D266C"
          href="/admin/orders?status=accepted"
        />

        <DashboardCard
          label="Completed Orders"
          value={stats.completed}
          description="Successfully finished"
          icon={<Trophy size={28} color="white" />}
          color="#2D266C"
          href="/admin/orders?status=completed"
        />

        <DashboardCard
          label="Cancelled Orders"
          value={stats.cancelled}
          description="Cancelled or failed"
          icon={<XCircle size={28} color="white" />}
          color="#2D266C"
          href="/admin/orders?status=cancelled"
        />

      </div>

      <div className="quick-actions">
  <h2 className="actions-title">Quick Actions</h2>

  <div className="actions-grid">

        <button
      className="action-card"
      onClick={() => setShowCleanerModal(true)}
    >
      <div className="action-icon">
        <UserPlus size={28} />
      </div>

      <div className="action-content">
        <h3>Register Cleaner</h3>
        <p>Create a cleaner account</p>
      </div>

      <div className="action-arrow">
        <ChevronRight size={20} />
      </div>
    </button>
    {/* View Orders */}
    <Link href="/admin/orders" className="action-card view-orders">
      <div className="action-icon">
        <ClipboardList size={28} />
      </div>

      <div className="action-content">
        <h3>View All Orders</h3>
        <p>Manage and monitor all cleaning orders</p>
      </div>

      <div className="action-arrow">
        <ChevronRight size={20} />
      </div>
    </Link>

    {/* Manage Services */}
    <Link href="/admin/services" className="action-card manage-services">
      <div className="action-icon">
        <Settings size={28} />
      </div>

      <div className="action-content">
        <h3>Manage Services</h3>
        <p>Add, edit, or remove cleaning services</p>
      </div>

      <div className="action-arrow">
        <ChevronRight size={20} />
      </div>
    </Link>

    {/* Backup */}
    <button
      onClick={handleBackup}
      className="action-card backup"
      type="button"
    >
      <div className="action-icon">
        <DatabaseBackup size={28} />
      </div>

      <div className="action-content">
        <h3>Backup Database</h3>
        <p>Download a full backup of system data</p>
      </div>

      <div className="action-arrow">
        <ChevronRight size={20} />
      </div>
    </button>

    {/* Restore */}
    <label className="action-card restore">
      <div className="action-icon">
        <DatabaseZap size={28} />
      </div>

      <div className="action-content">
        <h3>Restore Database</h3>
        <p>Restore data from a backup file</p>
      </div>

      <div className="action-arrow">
        <ChevronRight size={20} />
      </div>

      <input
        type="file"
        accept="application/json"
        hidden
        onChange={(e) => {
          if (e.target.files?.[0]) {
            handleRestore(e.target.files[0]);
            e.target.value = "";
          }
        }}
      />
    </label>
    {/* Generate Report */}
{/* Date Range added */}
<GenerateReportForm />


  </div>

  {showCleanerModal && (
  <div className="modal-overlay">
    <div className="modal">
      <h3>Create Cleaner</h3>

      <input
        placeholder="Full name"
        value={newCleaner.full_name}
        onChange={e =>
          setNewCleaner({ ...newCleaner, full_name: e.target.value })
        }
      />

      <input
        placeholder="Email"
        type="email"
        value={newCleaner.email}
        onChange={e =>
          setNewCleaner({ ...newCleaner, email: e.target.value })
        }
      />

      <div className="password-field">
  <input
    placeholder="Password"
    type={showCleanerPassword ? "text" : "password"}
    value={newCleaner.password}
    onChange={e =>
      setNewCleaner({ ...newCleaner, password: e.target.value })
    }
  />

  <button
    type="button"
    onClick={() => setShowCleanerPassword(prev => !prev)}
    className="eye-btn"
  >
    {showCleanerPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
  </button>
</div>

      {cleanerError && <p className="error">{cleanerError}</p>}

      <div className="modal-actions">
        <button onClick={() => setShowCleanerModal(false)}>Cancel</button>

        <button onClick={createCleaner} disabled={creatingCleaner}>
          {creatingCleaner ? "Creating..." : "Create"}
        </button>
      </div>
    </div>
  </div>
)}
</div>

      <style jsx>{`
        .dashboard-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 1rem;
        }

        .dashboard-header {
          margin-bottom: 3rem;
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
          color: var(--brand);
          margin-bottom: 1.5rem;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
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
  width:340px;
  display:flex;
  flex-direction:column;
  gap:.6rem;
}

.modal input{
  padding:.6rem;
  border-radius:8px;
  border:1px solid #675ba0;
}

.modal-actions{
  display:flex;
  gap:.5rem;
}

.modal-actions button{
  flex:1;
  padding:.65rem;
  border:none;
  border-radius:10px;
  font-weight:700;
  cursor:pointer;
}

.modal-actions button:first-child{
  background:#e5e7eb;
  color:#111;
}

.modal-actions button:last-child{
  background:#2d266c;
  color:white;
}

.modal-actions button:last-child:disabled{
  opacity:.6;
  cursor:not-allowed;
}

.password-field{
  position:relative;
  display:flex;
}

.password-field input{
  width:100%;
  padding-right:42px;
}

.eye-btn{
  position:absolute;
  right:10px;
  top:50%;
  transform:translateY(-50%);
  border:none;
  background:none;
  cursor:pointer;
  color:#2d266c;
}

        .action-icon {
          font-size: 2rem;
        }

        .action-arrow {
          font-weight: bold;
          color: #2d266c;
          transition: transform 0.3s ease;
        }

        .action-card:hover .action-arrow {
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

:global(.action-card) {
  all: unset;

  display: flex;
  align-items: center;
  gap: 1rem;

  background: white;
  border: 2px solid #f0f0f0;
  border-radius: 16px;
  padding: 1.5rem;

  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);

  font-family: inherit;
}

:global(.action-card:hover) {
  transform: translateY(-4px);
  border-color: #2d266c;
}

/* OPTIONAL: subtle semantic color hint, still solid */
:global(.action-card.restore:hover) {
  border-color: #dc2626;
}

:global(.action-icon) {
  font-size: 2rem;
}

:global(.action-arrow) {
  margin-left: auto;
  color: #2d266c;
  transition: transform 0.3s ease;
}

:global(.action-card:hover .action-arrow) {
  transform: translateX(4px);
}






      `}</style>
    </Link>
  );
}
