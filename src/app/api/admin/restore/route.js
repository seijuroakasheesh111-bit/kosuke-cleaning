import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    const body = await req.json();
    const { tables } = body;

    if (!tables || typeof tables !== "object") {
      return Response.json(
        { error: "Invalid restore payload" },
        { status: 400 }
      );
    }

    // ✅ Await cookies (Next.js App Router requirement)
    const cookieStore = await cookies();

    // ✅ Supabase server client with auth context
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

    if (profileError || profile?.role !== "admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    // 🧠 Tables to SKIP (by design)
    const SKIP_TABLES = new Set([
      "order_history", // audit log – intentionally excluded
      "auth.users",
    ]);

    // 🧠 Tables with identity `id` columns
    const STRIP_ID_TABLES = new Set([
      "orders",
      "services",
    ]);

    for (const [table, rows] of Object.entries(tables)) {
      if (SKIP_TABLES.has(table)) {
        console.warn(`Skipping table: ${table}`);
        continue;
      }

      if (!Array.isArray(rows) || rows.length === 0) continue;

      let processedRows = rows;

      // 🔥 Strip identity IDs where needed
      if (STRIP_ID_TABLES.has(table)) {
        processedRows = rows.map((row) => {
          const r = { ...row };
          delete r.id;
          return r;
        });
      }

      let upsertOptions = undefined;

// Services are unique by name
if (table === "services") {
  upsertOptions = { onConflict: "name" };
}

    const { error } = await supabase
    .from(table)
    .upsert(processedRows, upsertOptions);


      if (error) {
        console.error(`Restore failed for table ${table}:`, error);
        return Response.json(
          {
            error: `Restore failed for table ${table}`,
            details: error.message,
          },
          { status: 500 }
        );
      }
    }

    return Response.json({
      success: true,
      message:
        "Restore completed successfully (order history intentionally excluded).",
    });
  } catch (err) {
    console.error("Restore error:", err);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
