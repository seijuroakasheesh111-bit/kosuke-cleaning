"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function BookPage() {
  const supabase = createClient();
  const router = useRouter();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    contact_number: "",
    address: "",
    landmark: "",
    notes: "",
    service_id: "",
    date: "",
    start_time: "",
    end_time: "",
  });

  useEffect(() => {
    async function loadServices() {
      const { data } = await supabase.from("services").select("*");
      setServices(data || []);
      setLoading(false);
    }
    loadServices();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submitBooking(e) {
    e.preventDefault();

    const res = await fetch("/api/guest-book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    router.push(`/track/${data.guestId}`);
  }

  if (loading) return <p>Loading services...</p>;

  return (
    <div style={{ padding: "2rem", maxWidth: 600, margin: "auto" }}>
      <h1>Book Cleaning Service</h1>

      <form onSubmit={submitBooking} style={{ display: "grid", gap: 10 }}>
        <input name="name" placeholder="Full name" onChange={handleChange} required />
        <input name="contact_number" placeholder="Contact number" onChange={handleChange} required />
        <input name="address" placeholder="Address" onChange={handleChange} required />
        <input name="landmark" placeholder="Landmark" onChange={handleChange} />

        <select name="service_id" onChange={handleChange} required>
          <option value="">Select Service</option>
          {services.map(s => (
            <option key={s.id} value={s.id}>{s.name} — ₱{s.price}</option>
          ))}
        </select>

        <input type="date" name="date" onChange={handleChange} required />
        <input type="time" name="start_time" onChange={handleChange} required />
        <input type="time" name="end_time" onChange={handleChange} required />

        <textarea name="notes" placeholder="Notes" onChange={handleChange} />

        <button type="submit">Submit Booking</button>
      </form>
    </div>
  );
}