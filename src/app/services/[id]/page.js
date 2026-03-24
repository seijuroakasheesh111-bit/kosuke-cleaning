"use client";
/**
 * Service details page
 * Shows detailed info for a single service and renders an order form.
 */
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import OrderForm from "@/app/components/OrderForm";

export default function ServicePage() {
  const { id } = useParams();
  const [service, setService] = useState(null);

  useEffect(() => {
    const fetchService = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        console.error("Error fetching service:", error);
      } else {
        setService(data);
      }
    };

    if (id) fetchService();
  }, [id]);

  if (!service) return <p>Loading...</p>;

  return (
    <div className="service-page">
      <div className="service-container">
        <OrderForm serviceId={service.id} guestMode />
      </div>

      <style jsx>{`
        .service-page {
          min-height: 100vh;
          padding: 80px 16px 60px;

          background: linear-gradient(
            135deg,
            #2D266C 0%,
            #1a1a2e 50%,
            #0f0f1a 100%
          );
        }

        .service-container {
          max-width: 640px;
          margin: 0 auto;
        }
      `}</style>
    </div>
  );
}