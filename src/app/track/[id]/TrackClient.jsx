"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import QRCode from "react-qr-code";

export default function TrackClient({ initialOrder, guestId }) {
  const supabase = createClient();
  const [order, setOrder] = useState(initialOrder);

  const [trackUrl, setTrackUrl] = useState("");

    useEffect(() => {
    setTrackUrl(`${window.location.origin}/track/${guestId}`);
    }, [guestId]);

  /* -------- realtime subscription -------- */
  useEffect(() => {
  let interval;

  async function refreshOrder() {
    const { data } = await supabase
      .from("orders")
      .select(`*, services(name)`)
      .eq("guest_id", guestId)
      .maybeSingle();

    if (data) {
      setOrder(data);

      // stop polling when order is finished
      if (["completed", "cancelled"].includes(data.status)) {
        clearInterval(interval);
      }
    }
  }

  // poll every 5 seconds
  interval = setInterval(refreshOrder, 5000);

  return () => clearInterval(interval);
}, [guestId]);

  if (!order) {
    return (
      <div className="wrapper">
        <p>Booking not found.</p>
      </div>
    );
  }

  /* -------- status label mapping -------- */
  const statusClass = {
    pending: "pending",
    taken: "accepted",
    in_progress: "accepted",
    completed: "completed",
    cancelled: "cancelled",
  };

  function copyLink() {
    navigator.clipboard.writeText(trackUrl);
    alert("Tracking link copied!");
  }

  return (
    <div className="wrapper">
      <div className="card">
        <h1 className="title">Booking Status</h1>

        <div className="status">
          Status:
          <span className={`badge ${statusClass[order.status]}`}>
            {order.status.replace("_", " ")}
          </span>
        </div>

        <div className="info">
          <div className="row">
            <span>Name</span>
            <b>{order.name}</b>
          </div>

          <div className="row">
            <span>Service</span>
            <b>{order.services?.name}</b>
          </div>

          <div className="row">
            <span>Date</span>
            <b>{order.date}</b>
          </div>

          <div className="row">
            <span>Address</span>
            <b>{order.address}</b>
          </div>
        </div>

        {/* QR */}
        <div className="qrSection">
          {trackUrl && (
                <QRCode value={trackUrl} size={220} level="H" />
            )}
          <p style={{ fontSize: 12, marginTop: 6 }}>
            Scan to check booking status
          </p>
        </div>

        {/* Link */}
        <div className="linkBox">
          <input value={trackUrl} readOnly />
          <button onClick={copyLink}>Copy</button>
        </div>
      </div>

      <style jsx>{`
        .wrapper{
          min-height:100vh;
          display:flex;
          align-items:center;
          justify-content:center;
          background:#f8fafc;
        }

        .card{
          width:100%;
          max-width:500px;
          background:white;
          padding:2rem;
          border-radius:18px;
          box-shadow:0 10px 40px rgba(0,0,0,.1);
        }

        .title{
          text-align:center;
          color:#2d266c;
          font-weight:800;
          margin-bottom:1rem;
        }

        .status{
          text-align:center;
          margin-bottom:1.5rem;
        }

        .badge{
          margin-left:.5rem;
          padding:.3rem .8rem;
          border-radius:999px;
          font-size:.8rem;
          text-transform:capitalize;
        }

        .pending{ background:#fef3c7; color:#92400e; }
        .accepted{ background:#dbeafe; color:#1e40af; }
        .completed{ background:#dcfce7; color:#166534; }
        .cancelled{ background:#fee2e2; color:#991b1b; }

        .info{
          display:grid;
          gap:.5rem;
          margin-bottom:1.5rem;
        }

        .row{
          display:flex;
          justify-content:space-between;
          border-bottom:1px dashed #ddd;
          padding-bottom:.3rem;
        }

        .qrSection{
          text-align:center;
          margin:1rem 0;
        }

        .linkBox{
          display:flex;
          gap:.4rem;
        }

        .linkBox input{
          flex:1;
          padding:.5rem;
          border-radius:6px;
          border:1px solid #ccc;
        }

        .linkBox button{
          background:#2d266c;
          color:white;
          border:none;
          padding:.5rem .8rem;
          border-radius:6px;
          cursor:pointer;
        }
      `}</style>
    </div>
  );
}