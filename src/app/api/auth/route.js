import { createClient } from "@supabase/supabase-js";

export async function POST(req) {
  try {
    const { email } = await req.json();
    if (!email) return Response.json({ exists: false });

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY // server only
    );

    const { data, error } = await supabase.auth.admin.listUsers();

    if (error) throw error;

    const exists = data.users.some(u => u.email === email);

    return Response.json({ exists });
  } catch (e) {
    return Response.json({ exists: false }, { status: 500 });
  }
}