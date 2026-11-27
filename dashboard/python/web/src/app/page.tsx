import DashboardClient from "@/components/DashboardClient";
import { BookingsResponse, DashboardResponse, FilterOptions } from "@/types/dashboard";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export const dynamic = "force-dynamic";

async function fetchInitialData(): Promise<{
  filters: FilterOptions;
  dashboard: DashboardResponse;
  bookings: BookingsResponse;
}> {
  const [filtersRes, dashRes, bookRes] = await Promise.all([
    fetch(`${API_BASE}/api/filters`, { cache: "no-store" }),
    fetch(`${API_BASE}/api/dashboard`, { cache: "no-store" }),
    fetch(`${API_BASE}/api/bookings?page=1&page_size=8`, { cache: "no-store" }),
  ]);

  if (!filtersRes.ok || !dashRes.ok || !bookRes.ok) {
    throw new Error("Layanan data analisis tidak merespons dengan benar.");
  }

  const [filters, dashboard, bookings] = await Promise.all([
    filtersRes.json(),
    dashRes.json(),
    bookRes.json(),
  ]);

  return { filters, dashboard, bookings };
}

export default async function HomePage() {
  const { filters, dashboard, bookings } = await fetchInitialData();
  return (
    <DashboardClient
      initialFilters={filters}
      initialDashboard={dashboard}
      initialBookings={bookings}
    />
  );
}
