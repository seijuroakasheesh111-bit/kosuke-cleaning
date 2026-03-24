"use client";

export default function OrderDetailsContent({
  order,
  onClose,
  isModal = false,
}) {
  return (
    <div className={`order-details-container ${isModal ? "modal" : ""}`}>
      {isModal && (
        <button className="modal-close" onClick={onClose}>
          ✕
        </button>
      )}

      <div className="order-ui">
        <h1>Order #{order.id}</h1>
        <p>{order.services?.name}</p>
        <p>Status: {order.status}</p>
      </div>
    </div>
  );
}
