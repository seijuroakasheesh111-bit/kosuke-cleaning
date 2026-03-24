import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";

export async function POST(req) {
  try {
    const body = await req.json();

    const {
      name,
      contact_number,
      address,
      landmark,
      notes,
      service_id,
      date,
      start_time,
      end_time
    } = body;

    // ✅ Validate only required guest fields
    if (
        !name ||
        !contact_number ||
        !address ||
        !service_id ||
        !date ||
        !start_time ||
        !end_time
      ) {
        return Response.json({ error: "Missing required fields" }, { status: 400 });
      }

const toMinutes = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const start = toMinutes(start_time);
const end = toMinutes(end_time);
const duration = end - start;

if (start < 540 || end > 1020) {
  return Response.json(
    { error: "Bookings must be between 9:00 AM and 5:00 PM." },
    { status: 400 }
  );
}

if (duration < 60 || duration > 180) {
  return Response.json(
    { error: "Booking duration must be between 1 and 3 hours." },
    { status: 400 }
  );
}

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const guestId = randomUUID();

    const { error } = await supabase.from("orders").insert([
      {
        guest_id: guestId,
        client_id: null,
        cleaner_id: null,
        service_id,
        name,
        contact_number,
        address,
        landmark: landmark || null,
        notes: notes || null,
        date,
        start_time,
        end_time,
        status: "pending",
      }
    ]);

    if (error) {
      console.error("INSERT ERROR:", error);
      return Response.json(
        { error: "Database insert failed" },
        { status: 500 }
      );
    }

    return Response.json({ guestId });

  } catch (err) {
    console.error("SERVER ERROR:", err);
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}