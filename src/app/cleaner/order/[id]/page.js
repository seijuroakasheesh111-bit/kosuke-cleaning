"use client";
/**
 * Cleaner order details page
 * Displays a single order's details for cleaners and provides action controls.
 */
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { printReceipt } from "@/utils/printReceipt";

export default function CleanerOrderDetails() {
  const { id } = useParams();
  const router = useRouter();
  const supabase = createClient();
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(null);


  useEffect(() => {
    async function fetchOrder() {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          id,
          name,
          address,
          contact_number,
          landmark,
          notes,
          status,
          created_at,
          services(name, price),
          cleaner_id,
          start_time,
end_time,
date
        `)
        .eq("id", id)
        .single();

      if (error) {
        console.error(error);
        setMessage("❌ Failed to load order details.");
      } else {
        setOrder(data);
      }

      setLoading(false);
    }

    fetchOrder();
  }, [id]);

  async function handleUpdateStatus(newStatus) {
  // ✅ Get the logged-in user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    alert("You must be logged in to update status.");
    return;
  }

  // ✅ Fetch profile to verify role
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "cleaner") {
    alert("You must be logged in as a cleaner to update status.");
    return;
  }

  setUpdating(true);
  setMessage("");

  // ✅ Update order status for this cleaner
  const { error } = await supabase
    .from("orders")
    .update({ status: newStatus })
    .eq("id", id)
    .eq("cleaner_id", profile.id);

  if (error) {
    console.error(error);
    setMessage("❌ Failed to update order status.");
  } else {
    setMessage(`✅ Order marked as "${getStatusText(newStatus)}".`);

    // ✅ Refresh the latest order data
    const { data, error: fetchError } = await supabase
      .from("orders")
      .select(`
        id,
        name,
        address,
        contact_number,
        landmark,
        notes,
        status,
        created_at,
        services(name, price),
        cleaner_id
      `)
      .eq("id", id)
      .single();

    if (!fetchError) {
      setOrder(data);
    }
  }

  setUpdating(false);
}


  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#FBD238';
      case 'taken':
        return '#2D266C';
      case 'in_progress':
        return '#3B82F6';
      case 'completed':
        return '#10B981';
      case 'cancelled':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'taken':
        return 'Accepted';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const getNextActions = (status) => {
    switch (status) {
      case 'taken':
        return { label: 'Start Job', status: 'in_progress', color: '#3B82F6' };
      case 'in_progress':
        return { label: 'Mark Completed', status: 'completed', color: '#10B981' };
      default:
        return null;
    }
  };

  if (loading) return (
    <div className="loading-container">
      <div className="spinner"></div>
      <p>Loading order details...</p>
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
          width: 40px;
          height: 40px;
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
  
  if (!order) return (
    <div className="error-container">
      <div className="error-icon">❌</div>
      <h2>Order Not Found</h2>
      <p>The order you're looking for doesn't exist or you don't have permission to view it.</p>
      <button onClick={() => router.push("/cleaner/orders")} className="back-button">
        Back to Orders
      </button>
      <style jsx>{`
        .error-container {
          text-align: center;
          padding: 4rem 2rem;
          max-width: 400px;
          margin: 0 auto;
        }
        
        .error-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }
        
        .back-button {
          background: linear-gradient(135deg, #2D266C, #3d35a0);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 1rem;
        }
      `}</style>
    </div>
  );

  const nextAction = getNextActions(order.status);

  function confirmAction(status) {
    setPendingStatus(status);
    setConfirmOpen(true);
  }

  async function proceedAction() {
    if (!pendingStatus) return;
    setConfirmOpen(false);
    await handleUpdateStatus(pendingStatus);
  }


  return (
  <div className="order-details-container">
    {/* =========================
        RECEIPT (PRINT-ONLY)
    ========================= */}
    <div className="receipt">
      <div className="receipt-center">
        <h2>Kosuke Cleaning Services</h2>
        <p>Official Service Receipt</p>
      </div>

      <div className="receipt-divider" />

      <div className="receipt-row">
        <span>Order ID</span>
        <span>#{order.id}</span>
      </div>
      <div className="receipt-row">
        <span>Date</span>
        <span>{new Date(order.created_at).toLocaleDateString()}</span>
      </div>

      <div className="receipt-divider" />

      <div className="receipt-row">
        <span>Customer</span>
        <span>{order.name}</span>
      </div>
      <div className="receipt-row">
        <span>Contact</span>
        <span>{order.contact_number}</span>
      </div>

      <div className="receipt-divider" />

      <div className="receipt-row">
        <span>Service</span>
        <span>{order.services?.name}</span>
      </div>
      <div className="receipt-row">
        <span>Price</span>
        <span>₱{order.services?.price}</span>
      </div>

      <div className="receipt-divider" />

      <div className="receipt-row receipt-total">
        <span>Total</span>
        <span>₱{order.services?.price}</span>
      </div>

      <div className="receipt-divider" />

      <p className="receipt-footer">
        Thank you for choosing<br />
        Kosuke Cleaning Services
      </p>
    </div>

    {/* =========================
        NORMAL PAGE UI
    ========================= */}
    <div className="order-ui">
      <div className="order-header">
        <div className="header-content">
          <button
            onClick={() => router.push("/cleaner/orders")}
            className="back-button"
          >
            ← Back to Orders
          </button>

          <h1 className="order-title">
            Order #{order.id}
            <span className="service-name">{order.services?.name}</span>
          </h1>

          <div
            className="status-badge"
            style={{ backgroundColor: getStatusColor(order.status) }}
          >
            {getStatusText(order.status)}
          </div>

          <button
            onClick={() => printReceipt(order)}
            className="print-button"
          >
           Print Receipt
          </button>

        </div>
      </div>

      <div className="order-content">
        <div className="details-grid">
          <div className="detail-section">
            <h3 className="section-title">Customer Information</h3>

            <div className="detail-item">
              <div className="detail-icon"></div>
              <div className="detail-content">
                <label>Client Name</label>
                <p>{order.name}</p>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon"></div>
              <div className="detail-content">
                <label>Contact Number</label>
                <p>{order.contact_number}</p>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h3 className="section-title">Service Details</h3>

            <div className="detail-item">
              <div className="detail-icon"></div>
              <div className="detail-content">
                <label>Service</label>
                <p>{order.services?.name}</p>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon"></div>
              <div className="detail-content">
                <label>Price</label>
                <p className="price">₱{order.services?.price}</p>
              </div>
            </div>
          </div>

          <div className="detail-section full-width">
            <h3 className="section-title">Location Details</h3>

            <div className="detail-item">
              <div className="detail-icon"></div>
              <div className="detail-content">
                <label>Address</label>
                <p>{order.address}</p>
              </div>
            </div>

            {order.landmark && (
              <div className="detail-item">
                <div className="detail-icon"></div>
                <div className="detail-content">
                  <label>Landmark</label>
                  <p>{order.landmark}</p>
                </div>
              </div>
            )}
          </div>

          {order.notes && (
            <div className="detail-section full-width">
              <h3 className="section-title">Additional Notes</h3>
              <div className="notes-content">
                <div className="detail-icon"></div>
                <p>{order.notes}</p>
              </div>
            </div>
          )}

          <div className="detail-section full-width">
            <h3 className="section-title">Order Information</h3>
            <div className="detail-item">
              <div className="detail-icon"></div>
              <div className="detail-content">
                <label>Order Created</label>
                <p>{new Date(order.created_at).toLocaleString()}</p>
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-icon"></div>
              <div className="detail-content">
                <label>Start Time</label>
            <p>{order.start_time ? order.start_time.slice(0, 5) : "—"}</p>
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-icon"></div>
              <div className="detail-content">
                <label>End Time</label>
              <p>{order.end_time ? order.end_time.slice(0, 5) : "—"}</p>
              </div>
            </div>
            
          </div>
        </div>

        {nextAction && (
          <div className="action-section">
            <h3 className="section-title">Next Action</h3>
            <button
              onClick={() => confirmAction(nextAction.status)}

              disabled={updating}
              className="action-button"
              style={{
                background: `linear-gradient(135deg, ${nextAction.color}, ${nextAction.color}dd)`,
                opacity: updating ? 0.7 : 1,
              }}
            >
              {updating ? "Updating..." : nextAction.label}
            </button>
          </div>
        )}

        {message && (
          <div className={`message ${message.includes("✅") ? "success" : "error"}`}>
            {message}
          </div>
        )}
      </div>
    </div>

        {confirmOpen && (
          <div className="modal-overlay">
            <div className="modal">
              <h3>Confirm Action</h3>
              <p>Are you sure you want to {nextAction.label.toLowerCase()}?</p>

              <div className="modal-actions">
                <button className="cancel" onClick={() => setConfirmOpen(false)}>
                  Cancel
                </button>

                <button className="confirm" onClick={proceedAction}>
                  Yes, Continue
                </button>
              </div>
            </div>
          </div>
        )}

      <style jsx>{`
        .order-details-container {
  max-width: 900px;
  margin: 2rem auto;
  padding: 0 1rem;
  background: none;
  border-radius: 20px;
  box-shadow: none;
  overflow: hidden;
}

        .order-header {
          background: linear-gradient(135deg, #2D266C, #1a1a1a);
          color: white;
          padding: 2rem;
        }

        .header-content {
          position: relative;
        }

        .modal-overlay{
          position:fixed;
          inset:0;
          background:rgba(0,0,0,0.45);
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
          box-shadow:0 20px 60px rgba(0,0,0,0.25);
        }

        .modal h3{
          margin:0 0 .5rem 0;
          color:#2D266C;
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
  background:#cc2828;
  color:white;
}

        .confirm{
          background:#2D266C;
          color:white;
        }


        .back-button {
          background: rgba(255, 255, 255, 0.1);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.2);
          padding: 0.5rem 1rem;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.3s ease;
          margin-bottom: 1rem;
        }

        .back-button:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: translateX(-2px);
        }

        .order-title {
          font-size: 1.75rem;
          font-weight: 800;
          margin: 0 0 1rem 0;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .service-name {
          font-size: 1.25rem;
          font-weight: 600;
          color: #FBD238;
          opacity: 0.9;
        }

        .status-badge {
          display: inline-block;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          color: white;
          font-size: 0.875rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .order-content {
          padding: 2rem;
        }

        .details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .detail-section {
          background: #f8fafc;
          border-radius: 12px;
          padding: 1.5rem;
          border: 1px solid #e2e8f0;
        }

        .detail-section.full-width {
          grid-column: 1 / span 2;
        }

        .section-title {
          font-size: 1.125rem;
          font-weight: 700;
          color: #2D266C;
          margin: 0 0 1rem 0;
          border-bottom: 2px solid #2D266C;
          padding-bottom: 0.5rem;
        }

        .detail-item {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .detail-item:last-child {
          margin-bottom: 0;
        }

        .detail-icon {
          font-size: 1.25rem;
          flex-shrink: 0;
          margin-top: 0.125rem;
        }

        .detail-content label {
          display: block;
          font-size: 0.875rem;
          font-weight: 600;
          color: #4a5568;
          margin-bottom: 0.25rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .detail-content p {
          margin: 0;
          color: #1a202c;
          font-weight: 500;
        }

        .price {
          color: #FBD238 !important;
          font-weight: 700 !important;
          font-size: 1.125rem;
        }

        .notes-content {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          background: white;
          padding: 1rem;
          border-radius: 8px;
          border-left: 4px solid #2D266C;
        }

        .notes-content p {
          margin: 0;
          color: #4a5568;
          line-height: 1.5;
        }

        .action-section {
          text-align: center;
          padding: 2rem;
          background: linear-gradient(135deg, #f8fafc, #f1f5f9);
          border-radius: 12px;
          border: 2px dashed #cbd5e0;
        }

        .action-button {
          background: linear-gradient(135deg, #2D266C, #3d35a0);
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 12px;
          font-size: 1.125rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        }

        .action-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
        }

        .action-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .button-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid transparent;
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        .message {
          margin-top: 1.5rem;
          padding: 1rem;
          border-radius: 10px;
          text-align: center;
          font-weight: 600;
          font-size: 0.95rem;
          animation: slideIn 0.3s ease;
        }

        .message.success {
          background: linear-gradient(135deg, #d4edda, #c3e6cb);
          color: #155724;
          border: 1px solid #c3e6cb;
        }

        .message.error {
          background: linear-gradient(135deg, #f8d7da, #f5c6cb);
          color: #721c24;
          border: 1px solid #f5c6cb;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .order-details-container {
            margin: 0.5rem;
            border-radius: 16px;
          }

          .order-header {
            padding: 1.5rem;
          }

          .order-content {
            padding: 1.5rem;
          }

          .details-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .detail-section.full-width {
            grid-column: 1;
          }

          .order-title {
            font-size: 1.5rem;
          }

          .service-name {
            font-size: 1.125rem;
          }
        }

        @media (max-width: 480px) {
          .order-header {
            padding: 1.25rem;
          }

          .order-content {
            padding: 1.25rem;
          }

          .detail-section {
            padding: 1.25rem;
          }

          .action-button {
            padding: 0.875rem 1.5rem;
            font-size: 1rem;
          }
        }

        /* Reduced motion for accessibility */
        @media (prefers-reduced-motion: reduce) {
          .back-button, .action-button {
            transition: none;
          }
          
          .back-button:hover, .action-button:hover:not(:disabled) {
            transform: none;
          }
          
          .button-spinner {
            animation: none;
          }
          
          .message {
            animation: none;
          }
        }
          /* ===================== */
        /* PRINT BUTTON */
        /* ===================== */
        .print-button {
          background: #FBD238;
          color: #1a1a1a;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 700;
          cursor: pointer;
          font-size: 0.9rem;
          margin-left: 0.75rem;
        }

      
        /* ===================== */
        /* PRINT STYLES */
        /* ===================== */
       @media print {

  html, body {
    margin:0 !important;
    padding:0 !important;
    background:white !important;
    height:auto !important;
  }

  .order-ui {
    display:none !important;
  }

  .order-details-container {
    margin:0 !important;
    padding:0 !important;
    box-shadow:none !important;
    background:none !important;
  }

  .receipt {
    display:block !important;
    max-width:320px;
    margin:0 auto;
    padding:12px;
  }

}



        /* =====================
   RECEIPT LAYOUT
===================== */

.receipt {
  display: none;
  font-size: 12px;
  line-height: 1.4;
  color: black;
  page-break-inside: avoid;
}


.receipt-center {
  text-align: center;
}

.receipt-center h2 {
  font-size: 14px;
  margin: 0;
  font-weight: 700;
}

.receipt-center p {
  margin: 2px 0;
  font-size: 11px;
}

.receipt-divider {
  border-top: 1px dashed #000;
  margin: 8px 0;
}

.receipt-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.receipt-row span:last-child {
  text-align: right;
}

.receipt-total {
  font-weight: 700;
}

.receipt-footer {
  text-align: center;
  margin-top: 12px;
  font-size: 11px;
}


      `}</style>
    </div>
  );
}