import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import TrackClient from "./TrackClient";

export default async function TrackPage({ params }) {
  const { id } = await params;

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

  const { data: order } = await supabase
    .from("orders")
    .select(`
      *,
      services(name)
    `)
    .eq("guest_id", id)
    .maybeSingle();

  return <TrackClient initialOrder={order} guestId={id} />;
}