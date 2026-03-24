import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);

    const year = Number(searchParams.get("year"));
    const month = Number(searchParams.get("month"));

    if (!year || !month || month < 1 || month > 12) {
      return Response.json(
        { error: "Invalid year or month" },
        { status: 400 }
      );
    }

    // ✅ IMPORTANT FIX: await cookies()
    const cookieStore = await cookies();

    // ✅ Correct Supabase server client
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          get(name) {
            return cookieStore.get(name)?.value;
          },
        },
      }
    );

    // 🔐 Auth check
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 🔐 Admin role check
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile.role !== "admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    // 📅 Date range
    const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
    const endDate = new Date(year, month, 0)
      .toISOString()
      .split("T")[0];

    // 📦 Fetch completed orders
    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select("service_id")
      .eq("status", "completed")
      .gte("date", startDate)
      .lte("date", endDate);

    if (ordersError) {
      return Response.json(
        { error: "Failed to fetch orders" },
        { status: 500 }
      );
    }

    // 📦 Fetch services
    const { data: services, error: servicesError } = await supabase
      .from("services")
      .select("id, name, price");

    if (servicesError) {
      return Response.json(
        { error: "Failed to fetch services" },
        { status: 500 }
      );
    }

    // 🧠 Build lookup
    const serviceMap = {};
    for (const s of services) {
      serviceMap[s.id] = {
        name: s.name,
        price: Number(s.price),
      };
    }

    // 📊 Aggregate
    const byService = {};
    let totalRevenue = 0;

    for (const order of orders) {
      const service = serviceMap[order.service_id];
      if (!service) continue;

      if (!byService[order.service_id]) {
        byService[order.service_id] = {
          service_id: order.service_id,
          service_name: service.name,
          price: service.price,
          order_count: 0,
          revenue: 0,
        };
      }

      byService[order.service_id].order_count++;
      byService[order.service_id].revenue += service.price;
      totalRevenue += service.price;
    }

    return Response.json({
      month: `${year}-${String(month).padStart(2, "0")}`,
      total_orders: orders.length,
      total_revenue: totalRevenue,
      by_service: Object.values(byService),
    });
  } catch (err) {
    console.error("Monthly report error:", err);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
