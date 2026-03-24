export async function fetchMonthlyReport(year, month) {
  const res = await fetch(
    `/api/admin/report/monthly?year=${year}&month=${month}`,
    {
      method: "GET",
      credentials: "include", // critical for Supabase auth
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Failed to fetch monthly report");
  }

  return data;
}
