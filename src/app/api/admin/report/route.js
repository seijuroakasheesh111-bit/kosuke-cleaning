// import { NextResponse } from "next/server";
// import { cookies } from "next/headers";
// import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
// import { createClient } from "@supabase/supabase-js";
// import PDFDocument from "pdfkit";

// /* ---------------------------
//    Supabase clients
// ---------------------------- */

// // Auth-aware client (uses cookies)
// function getAuthSupabase() {
//   return createRouteHandlerClient({ cookies });
// }

// // Service role client (bypasses RLS)
// const serviceSupabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL,
//   process.env.SUPABASE_SERVICE_ROLE_KEY
// );

// /* ---------------------------
//    GET /api/admin/report
// ---------------------------- */
// export async function GET() {
//   /* 1️⃣ Verify logged-in user */
//   const supabase = getAuthSupabase();
//   const {
//     data: { user },
//   } = await supabase.auth.getUser();

//   if (!user) {
//     return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
//   }

//   /* 2️⃣ Verify admin role */
//   const { data: profile, error: profileError } = await supabase
//     .from("profiles")
//     .select("role")
//     .eq("id", user.id)
//     .single();

//   if (profileError || profile?.role !== "admin") {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }

//   /* 3️⃣ Fetch dashboard data (service role) */
//   const { data: orders, error } = await serviceSupabase
//     .from("orders")
//     .select("status");

//   if (error) {
//     return NextResponse.json(
//       { error: "Failed to fetch orders" },
//       { status: 500 }
//     );
//   }

//   const stats = {
//     total: orders.length,
//     pending: 0,
//     accepted: 0,
//     completed: 0,
//     cancelled: 0,
//   };

//   for (const o of orders) {
//     if (stats[o.status] !== undefined) stats[o.status]++;
//   }

//   /* 4️⃣ Generate PDF */
//   const doc = new PDFDocument({ margin: 50 });
//   const chunks = [];

//   doc.on("data", (chunk) => chunks.push(chunk));
//   doc.on("end", () => {});

//   doc.fontSize(22).text("Admin Dashboard Report", { align: "center" });
//   doc.moveDown();

//   doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`);
//   doc.moveDown(2);

//   doc.fontSize(14).text("Order Summary");
//   doc.moveDown();

//   doc.fontSize(12);
//   doc.text(`Total Orders: ${stats.total}`);
//   doc.text(`Pending Orders: ${stats.pending}`);
//   doc.text(`Accepted Orders: ${stats.accepted}`);
//   doc.text(`Completed Orders: ${stats.completed}`);
//   doc.text(`Cancelled Orders: ${stats.cancelled}`);

//   doc.end();

//   const pdfBuffer = Buffer.concat(chunks);

//   return new NextResponse(pdfBuffer, {
//     headers: {
//       "Content-Type": "application/pdf",
//       "Content-Disposition": `attachment; filename="admin-report-${Date.now()}.pdf"`,
//     },
//   });
// }

//