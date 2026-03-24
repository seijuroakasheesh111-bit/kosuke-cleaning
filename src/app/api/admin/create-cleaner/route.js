import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    const body = await req.json();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;
    const full_name = body.full_name?.trim();

    if (!email || !password || !full_name) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    /* =====================================================
       VERIFY ADMIN SESSION
    ===================================================== */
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

    /* =====================================================
       ADMIN CLIENT (SERVICE ROLE)
    ===================================================== */
    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    /* =====================================================
       CHECK IF EMAIL ALREADY EXISTS
    ===================================================== */
    const { data: existingUsers, error: listError } =
      await admin.auth.admin.listUsers();

    if (listError) {
      return Response.json(
        { error: "Failed checking existing users" },
        { status: 500 }
      );
    }

    const existing = existingUsers.users.find(
      (u) => u.email?.toLowerCase() === email
    );

    if (existing) {
      return Response.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    /* =====================================================
       CREATE AUTH USER
    ===================================================== */
    const { data: newUser, error: createError } =
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name,
          role: "cleaner",
        },
      });

    if (createError || !newUser?.user) {
      return Response.json(
        { error: createError?.message || "Failed to create user" },
        { status: 400 }
      );
    }

    const userId = newUser.user.id;

    /* =====================================================
       UPSERT PROFILE (SAFE AGAINST DUPLICATES)
    ===================================================== */
    const { error: profileError } = await admin
      .from("profiles")
      .upsert({
        id: userId,
        full_name,
        role: "cleaner",
      });

    if (profileError) {
      console.error("Profile error:", profileError);
      return Response.json(
        { error: "Failed creating profile" },
        { status: 500 }
      );
    }

    /* =====================================================
       SUCCESS
    ===================================================== */
    return Response.json({
      success: true,
      message: "Cleaner account created successfully",
    });

  } catch (err) {
    console.error("CREATE CLEANER ERROR:", err);
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}