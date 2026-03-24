import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fs from "fs";
import path from "path";


/**
 * Currency formatter (WinAnsi-safe)
 */
const formatCurrency = (amount) =>
  `PHP ${Number(amount).toLocaleString()}`;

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

    // 🔐 Auth context
    const cookieStore = await cookies();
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
    } = await supabase.auth.getUser();

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    // 📅 Date range
    const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
    const endDate = new Date(year, month, 0)
      .toISOString()
      .split("T")[0];

    // 📦 Fetch completed orders
    const { data: orders } = await supabase
      .from("orders")
      .select("service_id")
      .eq("status", "completed")
      .gte("date", startDate)
      .lte("date", endDate);

    // 📦 Fetch services
    const { data: services } = await supabase
      .from("services")
      .select("id, name, price");

    const serviceMap = {};
    services.forEach((s) => {
      serviceMap[s.id] = {
        name: s.name,
        price: Number(s.price),
      };
    });

    // 📊 Aggregate data
    const byService = {};
    let totalRevenue = 0;

    for (const order of orders) {
      const service = serviceMap[order.service_id];
      if (!service) continue;

      if (!byService[order.service_id]) {
        byService[order.service_id] = {
          name: service.name,
          price: service.price,
          count: 0,
          revenue: 0,
        };
      }

      byService[order.service_id].count++;
      byService[order.service_id].revenue += service.price;
      totalRevenue += service.price;
    }

    // =========================
    // 🧾 PDF GENERATION
    // =========================
    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595, 842]); // A4

    // load logo from /public
    const logoPath = path.join(process.cwd(), "public", "Kosuke-Logo.png");
    const logoBytes = fs.readFileSync(logoPath);
    const logoImage = await pdfDoc.embedPng(logoBytes);


    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const leftMargin = 50;
    let y = 800;

    const drawText = (text, x, size = 11, bold = false) => {
      page.drawText(text, {
        x,
        y,
        size,
        font: bold ? boldFont : font,
        color: rgb(0, 0, 0),
      });
    };

    const nextLine = (space = 14) => {
      y -= space;
    };

    const drawDivider = () => {
      page.drawLine({
        start: { x: leftMargin, y },
        end: { x: 545, y },
        thickness: 1,
        color: rgb(0.85, 0.85, 0.85),
      });
      nextLine(16);
    };

// ---- Title + Logo Row ----
const titleText = "Kosuke Cleaning Services";
const titleSize = 18;

// measure title width
const titleWidth = boldFont.widthOfTextAtSize(titleText, titleSize);

// make logo slightly bigger than title height
const logoScale = (titleSize * 1.25) / logoImage.height;
const logoDims = logoImage.scale(logoScale);

// draw title
drawText(titleText, leftMargin, titleSize, true);

// draw logo to the right of title
page.drawImage(logoImage, {
  x: leftMargin + titleWidth + 12, // spacing from title
  y: y - logoDims.height + titleSize + 2, // vertical alignment
  width: logoDims.width,
  height: logoDims.height,
});

nextLine(32);

drawText("Monthly Report", leftMargin, 14, true);
nextLine(18);

drawText(
  `Reporting Period: ${year}-${String(month).padStart(2, "0")}`,
  leftMargin
);
nextLine(20);

drawDivider();


    drawText("Monthly Report", leftMargin, 14, true);
    nextLine(18);

    drawText(
      `Reporting Period: ${year}-${String(month).padStart(2, "0")}`,
      leftMargin
    );
    nextLine(20);

    drawDivider();

    // -------- Summary --------
    drawText("Summary", leftMargin, 13, true);
    nextLine(16);

    drawText(`Total Completed Orders: ${orders.length}`, leftMargin);
    nextLine();

    drawText(
      `Total Revenue: ${formatCurrency(totalRevenue)}`,
      leftMargin
    );
    nextLine(20);

    drawDivider();

    // -------- Table Header --------
    drawText("Service Breakdown", leftMargin, 13, true);
    nextLine(18);

    drawText("Service", leftMargin, 11, true);
    drawText("Orders", 300, 11, true);
    drawText("Price", 370, 11, true);
    drawText("Revenue", 460, 11, true);
    nextLine(10);

    drawDivider();

    // -------- Table Rows --------
    for (const service of Object.values(byService)) {
      drawText(service.name, leftMargin);
      drawText(String(service.count), 300);
      drawText(formatCurrency(service.price), 370);
      drawText(formatCurrency(service.revenue), 460);
      nextLine(14);

      // Simple page break
      if (y < 80) {
        page = pdfDoc.addPage([595, 842]);
        y = 800;
      }
    }

    const pdfBytes = await pdfDoc.save();

    return new Response(pdfBytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="monthly-report-${year}-${month}.pdf"`,
      },
    });
  } catch (err) {
    console.error("PDF report error:", err);
    return Response.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
