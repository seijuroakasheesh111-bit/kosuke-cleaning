"use client";
/**
 * Admin - Services management page
 * Allows admins to view, create, edit and delete service offerings.
 */
import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";

import {
  Wrench,
  Plus,
  Save,
  Trash2,
  PackageSearch
} from "lucide-react";


export default function AdminServicesPage() {
  const supabase = createClient();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [message, setMessage] = useState("");

  const [newService, setNewService] = useState({
    name: "",
    description: "",
    price: "",
  });

  // Fetch services
  const fetchServices = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("id", { ascending: true });
      if (error) throw error;
      setServices(data || []);
    } catch (error) {
      console.error("fetchServices error:", error);
      setMessage("❌ Failed to load services.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Add new service
  const handleAddService = async () => {
    const { name, description, price } = newService;
    if (!name || !price) {
      setMessage("❌ Name and price are required.");
      return;
    }

    setActionLoading("add");
    try {
      const { error } = await supabase
        .from("services")
        .insert([{ name, description, price: parseFloat(price) }]);
      if (error) throw error;

      setNewService({ name: "", description: "", price: "" });
      fetchServices();
      setMessage("✅ Service added successfully!");
    } catch (error) {
      console.error("addService error:", error);
      setMessage("❌ Failed to add service.");
    } finally {
      setActionLoading(null);
    }
  };

  // Update service price
  const handleUpdatePrice = async (id, newPrice) => {
    setActionLoading(`update-${id}`);
    try {
      const { error } = await supabase
        .from("services")
        .update({ price: parseFloat(newPrice) })
        .eq("id", id);
      if (error) throw error;

      fetchServices();
      setMessage("✅ Price updated successfully!");
    } catch (error) {
      console.error("updatePrice error:", error);
      setMessage("❌ Failed to update price.");
    } finally {
      setActionLoading(null);
    }
  };

  // Delete service
  const handleDeleteService = async (id) => {
    if (
      !confirm(
        "Are you sure you want to delete this service? This action cannot be undone."
      )
    )
      return;

    setActionLoading(`delete-${id}`);
    try {
      const { error } = await supabase.from("services").delete().eq("id", id);
      if (error) throw error;

      fetchServices();
      setMessage("✅ Service deleted successfully!");
    } catch (error) {
      console.error("deleteService error:", error);
      setMessage("❌ Failed to delete service.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="admin-services-container">
      <div className="page-header">
        <h1 className="page-title">
          <Wrench size={28} strokeWidth={2} style={{ marginRight: "8px" }} />
          Manage Services
        </h1>

        <p className="page-subtitle">Add, edit, and manage cleaning services</p>
      </div>

      {/* Add new service form */}
      <div className="add-service-card">
        <h2 className="section-title">Add New Service</h2>
        <div className="form-grid">
          <div className="input-group">
            <label htmlFor="service-name" className="input-label">
              Service Name *
            </label>
            <input
              id="service-name"
              type="text"
              placeholder="Enter service name"
              value={newService.name}
              onChange={(e) =>
                setNewService({ ...newService, name: e.target.value })
              }
              className="form-input"
            />
          </div>

          <div className="input-group">
            <label htmlFor="service-description" className="input-label">
              Description
            </label>
            <input
              id="service-description"
              type="text"
              placeholder="Enter service description"
              value={newService.description}
              onChange={(e) =>
                setNewService({ ...newService, description: e.target.value })
              }
              className="form-input"
            />
          </div>

          <div className="input-group">
            <label htmlFor="service-price" className="input-label">
              Price (₱) *
            </label>
            <input
              id="service-price"
              type="number"
              placeholder="0.00"
              min={0}
              step="0.01"
              value={newService.price}
              onChange={(e) =>
                setNewService({ ...newService, price: e.target.value })
              }
              className="form-input"
            />
          </div>
        </div>

        <button
          onClick={handleAddService}
          disabled={actionLoading === "add"}
          className="add-button"
        >
          {actionLoading === "add" ? (
            <>
              <div className="button-spinner"></div>
              Adding...
            </>
          ) : (
            <>
              <Plus size={18} />
              Add Service
            </>
          )}
        </button>

      </div>

      {message && (
        <div
          className={`message ${message.includes("✅") ? "success" : "error"}`}
        >
          {message}
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading services...</p>
        </div>
      ) : (
        <div className="services-section">
          <h2 className="section-title">
            Current Services ({services.length})
          </h2>

          {services.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <PackageSearch size={60} strokeWidth={1.5} />
              </div>

              <h3>No services found</h3>
              <p>Add your first service to get started.</p>
            </div>
          ) : (
            <div className="services-grid">
              {services.map((service) => (
                <div key={service.id} className="service-card">
                  <div className="card-header">
                    <h3 className="service-name">{service.name}</h3>
                    <div className="service-price">₱{service.price}</div>
                  </div>

                  {service.description && (
                    <p className="service-description">{service.description}</p>
                  )}

                  <div className="service-id">ID: {service.id}</div>

                  <div className="card-actions">
                    <div className="price-update-group">
                      <input
                        type="number"
                        defaultValue={service.price}
                        min={0}
                        step="0.01"
                        id={`price-${service.id}`}
                        className="price-input"
                        placeholder="New price"
                      />
                      <button
                        onClick={() => {
                          const input = document.getElementById(`price-${service.id}`);
                          handleUpdatePrice(service.id, input.value);
                        }}
                        disabled={actionLoading === `update-${service.id}`}
                        className="action-button save-button"
                      >
                        {actionLoading === `update-${service.id}` ? (
                          <div className="button-spinner"></div>
                        ) : (
                          <Save size={18} />
                        )}
                      </button>

                    </div>

                    <button
                      onClick={() => handleDeleteService(service.id)}
                      disabled={actionLoading === `delete-${service.id}`}
                      className="action-button delete-button"
                    >
                      {actionLoading === `delete-${service.id}` ? (
                        <div className="button-spinner"></div>
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>

                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <style jsx>{`
        .admin-services-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 1rem;
        }

        .page-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .page-title {
          font-size: 2.5rem;
          font-weight: 800;
          color: #2d266c;
          margin: 0 0 0.5rem 0;
          background: linear-gradient(135deg, #2d266c, #1a1a1a);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .page-subtitle {
          font-size: 1.125rem;
          color: #666;
          margin: 0;
        }

        .add-service-card {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          border: 2px solid #f0f0f0;
          margin-bottom: 2rem;
          position: relative;
          overflow: hidden;
        }

        .add-service-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #2d266c, #fbd238);
        }

        .section-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #2d266c;
          margin: 0 0 1.5rem 0;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .input-group {
          display: flex;
          flex-direction: column;
        }

        .input-label {
          font-weight: 600;
          color: var(--label-color);
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .form-input {
          padding: 0.75rem 1rem;
          border: 2px solid var(--border-color);
          border-radius: 10px;
          font-size: 1rem;
          transition: all 0.3s ease;
          background: var(--input-bg);
          color: var(--input-text);
        }

        .form-input:focus {
          outline: none;
          border-color: var(--accent);
          background: var(--input-bg);
          box-shadow: 0 0 0 3px rgba(45, 38, 108, 0.1);
        }

        .add-button {
          background: linear-gradient(135deg, #2d266c, #3d35a0);
          color: white;
          border: none;
          padding: 0.875rem 1.5rem;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .add-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(45, 38, 108, 0.3);
        }

        .add-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .message {
          padding: 1rem;
          border-radius: 10px;
          text-align: center;
          font-weight: 600;
          margin-bottom: 1.5rem;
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

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem;
          text-align: center;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f4f6;
          border-top: 4px solid #2d266c;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        .services-section {
          margin-top: 2rem;
        }

        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 1.5rem;
        }

        .service-card {
          background: white;
          border: 2px solid #f0f0f0;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .service-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #2d266c, #fbd238);
        }

        .service-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
          gap: 1rem;
        }

        .service-name {
          font-size: 1.25rem;
          font-weight: 700;
          color: #2d266c;
          margin: 0;
          flex: 1;
        }

        .service-price {
          font-size: 1.5rem;
          font-weight: 800;
          color: #fbd238;
          background: #2d266c;
          padding: 0.25rem 0.75rem;
          border-radius: 8px;
          white-space: nowrap;
        }

        .service-description {
          color: #666;
          margin: 0 0 1rem 0;
          line-height: 1.4;
        }

        .service-id {
          font-size: 0.875rem;
          color: #888;
          margin-bottom: 1.5rem;
        }

        .card-actions {
          display: flex;
          gap: 0.75rem;
          align-items: center;
        }

        .price-update-group {
          display: flex;
          gap: 0.5rem;
          flex: 1;
        }

        .price-input {
          flex: 1;
          padding: 0.5rem 0.75rem;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-size: 0.9rem;
          min-width: 0;
        }

        .price-input:focus {
          outline: none;
          border-color: #2d266c;
        }

        .action-button {
          padding: 0.5rem;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 40px;
          height: 40px;
        }

        .save-button {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
        }

        .delete-button {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
        }

        .action-button:hover:not(:disabled) {
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }

        .action-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .button-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid transparent;
          border-top: 2px solid currentColor;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: #666;
          background: white;
          border-radius: 16px;
          border: 2px dashed #e2e8f0;
        }

        .empty-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
          opacity: 0.5;
        }

        .empty-state h3 {
          color: #4a5568;
          margin: 0 0 0.5rem 0;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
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
          .admin-services-container {
            padding: 1rem;
          }

          .page-title {
            font-size: 2rem;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .services-grid {
            grid-template-columns: 1fr;
          }

          .card-header {
            flex-direction: column;
            align-items: stretch;
            gap: 0.5rem;
          }

          .service-price {
            align-self: flex-start;
          }

          .card-actions {
            flex-direction: column;
          }

          .price-update-group {
            width: 100%;
          }
        }

        @media (max-width: 480px) {
          .add-service-card,
          .service-card {
            padding: 1.25rem;
          }

          .page-title {
            font-size: 1.75rem;
          }
        }

        /* Reduced motion for accessibility */
        @media (prefers-reduced-motion: reduce) {
          .service-card,
          .add-button,
          .action-button {
            transition: none;
          }

          .service-card:hover,
          .add-button:hover:not(:disabled) {
            transform: none;
          }

          .action-button:hover:not(:disabled) {
            transform: none;
          }

          .spinner,
          .button-spinner {
            animation: none;
          }

          .message {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
