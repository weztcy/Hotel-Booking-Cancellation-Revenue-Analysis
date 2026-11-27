"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpDown,
  BarChart3,
  Building2,
  CalendarRange,
  CheckCircle2,
  Compass,
  Euro,
  Filter,
  Globe2,
  Layers,
  Lightbulb,
  RotateCcw,
  Search,
  ShieldAlert,
  Table2,
  TrendingUp,
} from "lucide-react";
import {
  ActiveFilters,
  BookingsResponse,
  DashboardResponse,
  FilterOptions,
} from "@/types/dashboard";
import {
  formatCompactEuro,
  formatEuro,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import {
  HorizontalComparisonBars,
  LeadTimeRiskChart,
  MonthlyRevenueCancelChart,
  SeasonalityAdrChart,
} from "@/components/Charts";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const DEFAULT_FILTERS: ActiveFilters = {
  hotel: "Semua",
  year: "Semua",
  market_segment: "Semua",
  deposit_type: "Semua",
  customer_type: "Semua",
  origin: "Semua",
};

const NAV_ITEMS = [
  { id: "ringkasan", label: "Ringkasan Eksekutif", icon: BarChart3 },
  { id: "tren", label: "Tren & Properti", icon: TrendingUp },
  { id: "segmen", label: "Segmen & Deposit", icon: Layers },
  { id: "risiko", label: "Risiko & Musiman", icon: ShieldAlert },
  { id: "detail", label: "Detail Reservasi", icon: Table2 },
  { id: "insights", label: "Insights & Rekomendasi", icon: Lightbulb },
  { id: "definisi", label: "Definisi & Batasan", icon: Compass },
];

export default function DashboardClient({
  initialFilters,
  initialDashboard,
  initialBookings,
}: {
  initialFilters: FilterOptions;
  initialDashboard: DashboardResponse;
  initialBookings: BookingsResponse;
}) {
  const [filterOptions] = useState<FilterOptions>(initialFilters);
  const [filters, setFilters] = useState<ActiveFilters>(DEFAULT_FILTERS);
  const [dashboard, setDashboard] = useState<DashboardResponse>(initialDashboard);
  const [bookings, setBookings] = useState<BookingsResponse>(initialBookings);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Table state
  const [statusFilter, setStatusFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("estimated_booking_value");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState<number>(1);
  const [activeNav, setActiveNav] = useState<string>("ringkasan");

  const activeFilterCount = useMemo(
    () => Object.values(filters).filter((v) => v !== "Semua").length,
    [filters]
  );

  const buildQuery = useCallback((f: ActiveFilters, extra?: Record<string, string | number>) => {
    const params = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => params.set(k, v));
    if (extra) {
      Object.entries(extra).forEach(([k, v]) => params.set(k, String(v)));
    }
    return params.toString();
  }, []);

  const fetchDashboard = useCallback(
    async (nextFilters: ActiveFilters) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const qs = buildQuery(nextFilters);
        const res = await fetch(`${API_BASE}/api/dashboard?${qs}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`Gagal memuat ringkasan (${res.status})`);
        const data: DashboardResponse = await res.json();
        setDashboard(data);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Terjadi kesalahan saat memuat data.");
      } finally {
        setLoading(false);
      }
    },
    [buildQuery]
  );

  const fetchBookings = useCallback(
    async (
      nextFilters: ActiveFilters,
      nextStatus: string,
      nextSearch: string,
      nextSortBy: string,
      nextSortDir: "asc" | "desc",
      nextPage: number
    ) => {
      try {
        const qs = buildQuery(nextFilters, {
          status: nextStatus,
          search: nextSearch,
          sort_by: nextSortBy,
          sort_dir: nextSortDir,
          page: nextPage,
          page_size: 8,
        });
        const res = await fetch(`${API_BASE}/api/bookings?${qs}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`Gagal memuat tabel reservasi (${res.status})`);
        const data: BookingsResponse = await res.json();
        setBookings(data);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Gagal memuat daftar reservasi.");
      }
    },
    [buildQuery]
  );

  const handleFilterChange = (key: keyof ActiveFilters, value: string) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    setPage(1);
    fetchDashboard(next);
    fetchBookings(next, statusFilter, searchQuery, sortBy, sortDir, 1);
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setStatusFilter("Semua");
    setSearchQuery("");
    setSortBy("estimated_booking_value");
    setSortDir("desc");
    setPage(1);
    fetchDashboard(DEFAULT_FILTERS);
    fetchBookings(DEFAULT_FILTERS, "Semua", "", "estimated_booking_value", "desc", 1);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBookings(filters, statusFilter, searchQuery, sortBy, sortDir, page);
    }, 180);
    return () => clearTimeout(timer);
  }, [filters, statusFilter, searchQuery, sortBy, sortDir, page, fetchBookings]);

  const toggleSort = (col: string) => {
    if (sortBy === col) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(col);
      setSortDir("desc");
    }
    setPage(1);
  };

  const k = dashboard.kpis;
  const cityHotel = dashboard.by_hotel.find((h) => h.label === "City Hotel");
  const resortHotel = dashboard.by_hotel.find((h) => h.label === "Resort Hotel");

  return (
    <div id="dashboard-root" className="min-h-screen w-full bg-[#070b14] text-slate-100 flex">
      {/* Full-height Sidebar (flex self-stretch avoids fixed-position blank void in full-page capture) */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-slate-800/80 bg-[#0a101d] p-5 self-stretch">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/25 to-emerald-500/20 border border-sky-500/30 text-sky-400">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Hospitality BI
              </p>
              <p className="text-sm font-semibold text-slate-100 leading-tight">
                Revenue &amp; Risk Monitor
              </p>
            </div>
          </div>

          <nav className="flex flex-col gap-1" aria-label="Navigasi Dasbor">
            <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Navigasi Bagian
            </p>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActiveNav(item.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    isActive
                      ? "bg-sky-500/15 text-sky-300 border border-sky-500/25"
                      : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="rounded-xl border border-slate-800/90 bg-[#0e1525] p-3.5 flex flex-col gap-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Sorotan Penggerak Risiko
            </p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Rasio Realisasi</span>
              <span className="font-semibold text-emerald-400">
                {formatPercent(k.revenue_realization_rate_pct)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Potensi Hilang</span>
              <span className="font-semibold text-rose-400">
                {formatCompactEuro(k.lost_revenue_canceled)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Asosiasi Deposit (V)</span>
              <span className="font-semibold text-amber-300">0,4815 (Kuat)</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Korelasi Lead Time</span>
              <span className="font-semibold text-sky-300">ρ = 0,3165</span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/80 pt-4 text-[11px] text-slate-400 flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-slate-300 font-medium">
            <CalendarRange className="h-3.5 w-3.5 text-sky-400" />
            <span>Juli 2015 – Agustus 2017</span>
          </div>
          <p className="text-slate-500 leading-relaxed">
            Cakupan: City Hotel &amp; Resort Hotel. Total {formatNumber(filterOptions.total_records)}{" "}
            reservasi tervalidasi.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-5 py-5 lg:px-7 lg:py-6 flex flex-col gap-5">
        {/* Header */}
        <header
          id="ringkasan"
          className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-gradient-to-r from-[#0e1525] via-[#101a2e] to-[#0e1525] p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
                  <CalendarRange className="h-3 w-3" />
                  Periode Kedatangan: Juli 2015 – Agustus 2017
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  Sumber Data: Hotel Booking Demand ({formatNumber(filterOptions.total_records)} Baris Valid)
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Hotel Booking Cancellation &amp; Revenue Analysis
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                Evaluasi tingkat pembatalan reservasi, kebocoran pendapatan potensial, dan performa Average Daily Rate (ADR) pada segmen pasar &amp; saluran distribusi.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {loading && (
                <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-xs text-sky-300">
                  Memperbarui...
                </span>
              )}
              <button
                type="button"
                onClick={handleReset}
                disabled={activeFilterCount === 0 && statusFilter === "Semua" && !searchQuery}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 disabled:opacity-45"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filter {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
              </button>
            </div>
          </div>

          {/* Global Filter Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 pt-2 border-t border-slate-800/80">
            <FilterSelect
              label="Properti Hotel"
              value={filters.hotel}
              options={filterOptions.hotels}
              onChange={(v) => handleFilterChange("hotel", v)}
            />
            <FilterSelect
              label="Tahun Kedatangan"
              value={filters.year}
              options={filterOptions.years}
              onChange={(v) => handleFilterChange("year", v)}
            />
            <FilterSelect
              label="Segmen Pasar"
              value={filters.market_segment}
              options={filterOptions.market_segments}
              onChange={(v) => handleFilterChange("market_segment", v)}
            />
            <FilterSelect
              label="Tipe Deposit"
              value={filters.deposit_type}
              options={filterOptions.deposit_types}
              onChange={(v) => handleFilterChange("deposit_type", v)}
            />
            <FilterSelect
              label="Tipe Pelanggan"
              value={filters.customer_type}
              options={filterOptions.customer_types}
              onChange={(v) => handleFilterChange("customer_type", v)}
            />
            <FilterSelect
              label="Asal Tamu"
              value={filters.origin}
              options={filterOptions.origins}
              onChange={(v) => handleFilterChange("origin", v)}
            />
          </div>
        </header>

        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* KPI Cards Row */}
        <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
          <KpiCard
            title="Total Reservasi"
            value={formatNumber(k.total_bookings)}
            sub={`${formatNumber(k.realized_bookings)} terealisasi · ${formatNumber(k.canceled_bookings)} batal`}
            accent="sky"
            icon={<Building2 className="h-4 w-4 text-sky-400" />}
          />
          <KpiCard
            title="Tingkat Pembatalan"
            value={formatPercent(k.cancellation_rate_pct)}
            sub={`${formatNumber(k.no_show_bookings)} No-Show · ${formatNumber(k.repeated_guest_rate_pct, 2)}% tamu berulang`}
            accent="rose"
            icon={<ShieldAlert className="h-4 w-4 text-rose-400" />}
          />
          <KpiCard
            title="Pendapatan Terealisasi"
            value={formatCompactEuro(k.realized_revenue)}
            sub={`Realisasi ${formatPercent(k.revenue_realization_rate_pct)} dari ${formatCompactEuro(k.gross_potential_revenue)}`}
            accent="emerald"
            icon={<CheckCircle2 className="h-4 w-4 text-emerald-400" />}
          />
          <KpiCard
            title="Potensi Pendapatan Hilang"
            value={formatCompactEuro(k.lost_revenue_canceled)}
            sub={`${formatNumber(Math.round(k.total_room_nights))} total malam kamar dipesan`}
            accent="rose"
            icon={<Euro className="h-4 w-4 text-rose-400" />}
          />
          <KpiCard
            title="Rata-rata ADR"
            value={formatEuro(k.avg_adr, 2)}
            sub={`Median ${formatEuro(k.median_adr, 2)} · Batal ${formatEuro(k.avg_adr_canceled, 2)}`}
            accent="amber"
            icon={<TrendingUp className="h-4 w-4 text-amber-400" />}
          />
          <KpiCard
            title="Rata-rata Lead Time"
            value={`${formatNumber(k.avg_lead_time, 1)} hari`}
            sub={`Batal ${formatNumber(k.avg_lead_time_canceled, 1)}h vs Realisasi ${formatNumber(k.avg_lead_time_realized, 1)}h`}
            accent="sky"
            icon={<CalendarRange className="h-4 w-4 text-sky-400" />}
          />
        </section>

        {/* Section: Tren Bulanan & Perbandingan Properti */}
        <section id="tren" className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-8 rounded-2xl border border-slate-800/90 bg-[#0e1525] p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Tren Bulanan Realisasi Pendapatan, Potensi Hilang &amp; Tingkat Pembatalan
                </h2>
                <p className="text-xs text-slate-400">
                  Dinamika bulanan Juli 2015 – Agustus 2017 (perhatikan lonjakan ADR &amp; nilai hilang pada musim panas)
                </p>
              </div>
            </div>
            <MonthlyRevenueCancelChart data={dashboard.monthly_trend} />
          </div>

          <div className="xl:col-span-4 rounded-2xl border border-slate-800/90 bg-[#0e1525] p-5 flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Perbandingan Properti: City vs Resort Hotel
              </h2>
              <p className="text-xs text-slate-400">
                City Hotel mendominasi volume dan kebocoran; Resort unggul pada lama inap &amp; retensi.
              </p>
            </div>

            <div className="flex flex-col gap-3.5">
              {[
                {
                  name: "City Hotel",
                  row: cityHotel,
                  color: "border-sky-500/30 bg-sky-500/5",
                  badge: "text-sky-300",
                },
                {
                  name: "Resort Hotel",
                  row: resortHotel,
                  color: "border-emerald-500/30 bg-emerald-500/5",
                  badge: "text-emerald-300",
                },
              ].map(({ name, row, color, badge }) => (
                <div key={name} className={`rounded-xl border p-3.5 ${color}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-semibold ${badge}`}>{name}</span>
                    <span className="text-xs font-semibold text-slate-200">
                      {row ? `${formatNumber(row.bookings)} reservasi (${formatNumber(row.share_pct, 1)}%)` : "—"}
                    </span>
                  </div>
                  {row ? (
                    <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Batal:</span>
                        <span className="font-semibold text-rose-400">{formatPercent(row.cancel_rate)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Avg ADR:</span>
                        <span className="font-semibold text-amber-300">{formatEuro(row.avg_adr, 2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Realisasi:</span>
                        <span className="font-semibold text-emerald-400">{formatCompactEuro(row.realized_revenue)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Hilang:</span>
                        <span className="font-semibold text-rose-300">{formatCompactEuro(row.lost_revenue)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Avg Inap:</span>
                        <span className="text-slate-200">{formatNumber(row.avg_nights, 2)} malam</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Lead Time:</span>
                        <span className="text-slate-200">{formatNumber(row.avg_lead_time, 1)} hari</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">Tidak terpilih oleh filter aktif.</p>
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-lg bg-[#090f1d] border border-slate-800 px-3 py-2 text-[11px] text-slate-400">
              <strong className="text-slate-200">Temuan Kunci:</strong> City Hotel menyumbang{" "}
              <span className="text-rose-300 font-medium">65,07%</span> dari total kerugian pembatalan,
              namun Resort Hotel memiliki rata-rata lama inap <span className="text-emerald-300 font-medium">45% lebih lama</span>.
            </div>
          </div>
        </section>

        {/* Section: Segmen Pasar, Tipe Deposit & Negara */}
        <section id="segmen" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 rounded-2xl border border-slate-800/90 bg-[#0e1525] p-5 flex flex-col gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Risiko Pembatalan &amp; Kebocoran per Segmen Pasar
              </h2>
              <p className="text-xs text-slate-400">
                Online TA menyumbang 61,1% kerugian (€10,23 jt); Groups memiliki rasio batal tertinggi (61,1%).
              </p>
            </div>
            <HorizontalComparisonBars data={dashboard.by_market_segment.slice(0, 6)} accent="rose" />
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-slate-800/90 bg-[#0e1525] p-5 flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Paradoks Tipe Deposit
              </h2>
              <p className="text-xs text-slate-400">
                Asosiasi kategorikal terkuat (Cramér&apos;s V = 0,4815).
              </p>
            </div>
            <HorizontalComparisonBars data={dashboard.by_deposit_type} accent="amber" />
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-[11px] text-slate-300 leading-relaxed">
              <strong className="text-amber-300">Catatan Konteks:</strong> 99,36% reservasi{" "}
              <em>Non Refund</em> berasal dari blok <em>Groups</em> &amp; <em>Offline TA/TO</em> (lead time median 183 hari) yang tercatat batal/tidak terealisasi di sistem.
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-slate-800/90 bg-[#0e1525] p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Top Negara Asal &amp; Domestik vs Internasional
                </h2>
                <p className="text-xs text-slate-400">
                  Pasar domestik (PRT) mencatat pembatalan 56,7% vs Internasional 23,7%.
                </p>
              </div>
              <Globe2 className="h-4 w-4 text-sky-400 shrink-0" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {dashboard.by_origin
                .filter((o) => o.label !== "Tidak Diketahui")
                .map((o) => (
                  <div
                    key={String(o.label)}
                    className="rounded-xl border border-slate-800 bg-[#090f1d] px-3 py-2 text-xs"
                  >
                    <p className="text-slate-400">{String(o.label)}</p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      {formatPercent(o.cancel_rate)} batal
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatNumber(o.bookings)} res · {formatCompactEuro(o.lost_revenue)} hilang
                    </p>
                  </div>
                ))}
            </div>
            <HorizontalComparisonBars data={dashboard.by_country_top8.slice(0, 5)} accent="sky" />
          </div>
        </section>

        {/* Section: Risiko Lead Time, Musiman ADR & Permintaan Khusus */}
        <section id="risiko" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 rounded-2xl border border-slate-800/90 bg-[#0e1525] p-5 flex flex-col gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Eskalasi Risiko Pembatalan Berdasarkan Lead Time
              </h2>
              <p className="text-xs text-slate-400">
                Pola monotonik: risiko naik dari 9,6% (0–7 hari) menjadi 67,7% (&gt;365 hari).
              </p>
            </div>
            <LeadTimeRiskChart data={dashboard.by_lead_time_bucket} />
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-slate-800/90 bg-[#0e1525] p-5 flex flex-col gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Pola Musiman ADR &amp; Tingkat Pembatalan
              </h2>
              <p className="text-xs text-slate-400">
                Agustus mencatat puncak ADR (€140,26) sekaligus nilai hilang tertinggi (€3,03 jt).
              </p>
            </div>
            <SeasonalityAdrChart data={dashboard.seasonality} />
          </div>

          <div className="lg:col-span-3 rounded-2xl border border-slate-800/90 bg-[#0e1525] p-5 flex flex-col gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Sinyal Komitmen: Permintaan Khusus
              </h2>
              <p className="text-xs text-slate-400">
                Tamu tanpa special request memiliki tingkat batal 47,8% vs 22,1% dengan ≥1 request.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 mt-1">
              {dashboard.by_special_requests.map((row) => (
                <div key={String(row.label)} className="flex items-center justify-between text-xs gap-2">
                  <span className="w-20 shrink-0 text-slate-300 font-medium">
                    {row.label} request
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                      style={{ width: `${Math.max(3, 100 - row.cancel_rate)}%` }}
                    />
                  </div>
                  <span className="w-24 text-right text-slate-300 font-mono text-[11px]">
                    {formatNumber(row.cancel_rate, 1)}% batal
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-auto rounded-xl border border-slate-800 bg-[#090f1d] p-3 text-[11px] text-slate-400">
              <strong className="text-slate-200">Catatan Tarif ADR:</strong> Segmen menengah (&gt;€75–€120) dan atas (&gt;€120–€200) bersama menyumbang{" "}
              <span className="text-rose-300 font-semibold">72,9%</span> dari total pendapatan hilang.
            </div>
          </div>
        </section>

        {/* Section: Detail Data & Matriks */}
        <section id="detail" className="rounded-2xl border border-slate-800/90 bg-[#0e1525] p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Eksplorasi Detail Reservasi &amp; Nilai Transaksi
              </h2>
              <p className="text-xs text-slate-400">
                Menampilkan {formatNumber(bookings.total)} baris sesuai filter aktif (halaman {bookings.page} dari {bookings.total_pages})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Cari negara, segmen, tanggal..."
                  className="rounded-lg border border-slate-700 bg-[#090f1d] pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-700 bg-[#090f1d] px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
              >
                <option value="Semua">Status: Semua</option>
                <option value="Dibatalkan">Status: Dibatalkan</option>
                <option value="Terealisasi">Status: Terealisasi</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800/90">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#090f1d] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Properti</th>
                  <th
                    className="px-3 py-2.5 font-medium cursor-pointer hover:text-slate-200"
                    onClick={() => toggleSort("arrival_date")}
                  >
                    <span className="inline-flex items-center gap-1">
                      Tgl Kedatangan <ArrowUpDown className="h-3 w-3" />
                    </span>
                  </th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">Segmen Pasar</th>
                  <th className="px-3 py-2.5 font-medium">Deposit</th>
                  <th className="px-3 py-2.5 font-medium">Negara</th>
                  <th
                    className="px-3 py-2.5 font-medium text-right cursor-pointer hover:text-slate-200"
                    onClick={() => toggleSort("lead_time")}
                  >
                    <span className="inline-flex items-center justify-end gap-1">
                      Lead Time <ArrowUpDown className="h-3 w-3" />
                    </span>
                  </th>
                  <th
                    className="px-3 py-2.5 font-medium text-right cursor-pointer hover:text-slate-200"
                    onClick={() => toggleSort("total_nights")}
                  >
                    Malam
                  </th>
                  <th
                    className="px-3 py-2.5 font-medium text-right cursor-pointer hover:text-slate-200"
                    onClick={() => toggleSort("adr")}
                  >
                    ADR (€)
                  </th>
                  <th
                    className="px-3 py-2.5 font-medium text-right cursor-pointer hover:text-slate-200"
                    onClick={() => toggleSort("estimated_booking_value")}
                  >
                    <span className="inline-flex items-center justify-end gap-1">
                      Nilai Reservasi <ArrowUpDown className="h-3 w-3" />
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {bookings.rows.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-6 text-center text-slate-400">
                      Tidak ada baris reservasi yang cocok dengan kriteria pencarian.
                    </td>
                  </tr>
                ) : (
                  bookings.rows.map((r, idx) => (
                    <tr key={`${r.arrival_date}-${r.hotel}-${idx}`} className="hover:bg-slate-800/35">
                      <td className="px-3 py-2 font-medium text-slate-200">{r.hotel}</td>
                      <td className="px-3 py-2 font-mono text-slate-300">{r.arrival_date}</td>
                      <td className="px-3 py-2">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            r.is_canceled === 1
                              ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                              : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          }`}
                        >
                          {r.reservation_status}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-slate-300">{r.market_segment}</td>
                      <td className="px-3 py-2 text-slate-300">{r.deposit_type}</td>
                      <td className="px-3 py-2 font-mono text-slate-300">{r.country}</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-300">
                        {formatNumber(r.lead_time)} h
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-slate-300">
                        {formatNumber(r.total_nights)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-amber-300">
                        {formatEuro(r.adr, 2)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-semibold text-white">
                        {formatEuro(r.estimated_booking_value, 2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Menampilkan 8 baris per halaman</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-slate-200 disabled:opacity-40 hover:bg-slate-700"
              >
                Sebelumnya
              </button>
              <span className="font-mono text-slate-300">
                {bookings.page} / {bookings.total_pages}
              </span>
              <button
                type="button"
                disabled={page >= bookings.total_pages}
                onClick={() => setPage((p) => Math.min(bookings.total_pages, p + 1))}
                className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-slate-200 disabled:opacity-40 hover:bg-slate-700"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </section>

        {/* Section: Insights & Rekomendasi */}
        <section id="insights" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-800/90 bg-[#0e1525] p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-white">
                Temuan Utama Berbasis Bukti (Executive Insights)
              </h2>
            </div>
            <ul className="flex flex-col gap-2.5 text-xs text-slate-300 leading-relaxed">
              <li className="rounded-xl border border-slate-800 bg-[#090f1d] p-3">
                <strong className="text-rose-300">1. Konsentrasi Kebocoran di Online TA &amp; City Hotel:</strong>{" "}
                Online TA menyumbang <strong>61,14% (€10,23 jt)</strong> dari total pendapatan hilang karena volume besar (47,3% reservasi) dengan tingkat batal 36,76% dan skema <em>No Deposit</em> (99,9%).
              </li>
              <li className="rounded-xl border border-slate-800 bg-[#090f1d] p-3">
                <strong className="text-amber-300">2. Anomali Blok Non Refund &amp; Groups:</strong>{" "}
                <em>Non Refund</em> mencatat pembatalan <strong>99,36%</strong> (€3,60 jt hilang), terkonsentrasi pada blok <em>Groups</em> &amp; <em>Offline TA/TO</em> ber-lead time panjang (median 183 hari)—mengindikasikan reservasi blok spekulatif atau pencatatan terminasi blok dalam sistem.
              </li>
              <li className="rounded-xl border border-slate-800 bg-[#090f1d] p-3">
                <strong className="text-sky-300">3. Efek Lead Time &amp; Pasar Domestik (PRT):</strong>{" "}
                Pembatalan meningkat tajam di atas 90 hari (44,7%–67,7%). Tamu asal Portugal (PRT) memiliki tingkat pembatalan <strong>56,73%</strong> (€8,59 jt hilang) dibanding 23,68% tamu internasional.
              </li>
              <li className="rounded-xl border border-slate-800 bg-[#090f1d] p-3">
                <strong className="text-emerald-300">4. Sinyal Komitmen vs Artefak Operasional:</strong>{" "}
                Permintaan khusus (≥1 request) berasosiasi dengan penurunan batal lebih dari separuh (47,8% → 22,1%). Sebaliknya, rendahnya pembatalan pada perbedaan tipe kamar (5,41%) merupakan artefak proses check-in, bukan faktor pencegah pembatalan.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-[#0e1525] p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-white">
                Rekomendasi Bisnis &amp; Prioritas Aksi
              </h2>
            </div>
            <div className="flex flex-col gap-2.5 text-xs text-slate-300 leading-relaxed">
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
                <div className="flex items-center justify-between mb-1">
                  <strong className="text-emerald-300">P1 · Kebijakan Deposit Bertingkat untuk Lead Time &gt;90 Hari</strong>
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">Dampak Tinggi</span>
                </div>
                Terapkan uang muka parsial (mis. 1 malam pertama) pada pemesanan Online TA &amp; PRT dengan lead time &gt;90 hari dan 0 special request, khususnya periode puncak Apr–Okt.
              </div>
              <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-3">
                <div className="flex items-center justify-between mb-1">
                  <strong className="text-sky-300">P1 · Audit Kontrak &amp; Cutoff Date Segmen Groups / Offline TA</strong>
                  <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">Dampak Tinggi</span>
                </div>
                Tetapkan tenggat konfirmasi otomatis (<em>release cutoff</em> 45–60 hari sebelum kedatangan) dan verifikasi pembayaran aktual untuk blok berstatus <em>Non Refund</em> agar inventaris kamar tidak terkunci semu.
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3">
                <div className="flex items-center justify-between mb-1">
                  <strong className="text-amber-300">P2 · Konversi Saluran Direct &amp; Re-engagement Tamu Berulang</strong>
                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">Dampak Menengah</span>
                </div>
                Saluran <em>Direct</em> hanya memiliki pembatalan 15,37% dengan ADR tinggi (€115,63). Tawarkan insentif nilai tambah (sarapan/parkir/fleksibilitas tanggal) untuk memindahkan tamu OTA ke kanal langsung.
              </div>
              <div className="rounded-xl border border-slate-700 bg-[#090f1d] p-3">
                <div className="flex items-center justify-between mb-1">
                  <strong className="text-slate-200">P2 · Otomatisasi Pre-Arrival Check-In &amp; Overbooking Terkalibrasi</strong>
                  <span className="rounded bg-slate-700 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200">Operasional</span>
                </div>
                Kirim pengingat pre-arrival pada H-30 dan H-7 untuk menggali preferensi tamu (meningkatkan sinyal komitmen) serta gunakan kalibrasi overbooking dinamis di City Hotel.
              </div>
            </div>
          </div>
        </section>

        {/* Footer: Definitions & Limitations */}
        <footer
          id="definisi"
          className="rounded-2xl border border-slate-800/80 bg-[#0a101d] p-4 text-[11px] text-slate-400 flex flex-col gap-1.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300 font-medium">
            <span>Definisi Metrik &amp; Keterbatasan Data</span>
            <span>Periode Kedatangan: 1 Juli 2015 – 31 Agustus 2017</span>
          </div>
          <p className="leading-relaxed">
            <strong>Rumus:</strong> Nilai Reservasi = <code>ADR × (malam akhir pekan + malam hari kerja)</code>;
            Tingkat Pembatalan = <code>(Canceled + No-Show) / Total Reservasi</code>;
            Pendapatan Terealisasi mencakup status <em>Check-Out</em>, sedangkan Potensi Hilang mencakup nilai bruto reservasi berstatus batal.
            <strong className="ml-1">Batasan:</strong> Tahun 2015 (Jul–Des) dan 2017 (Jan–Agu) tidak penuh 12 bulan; 181 baris tidak valid (0 tamu / ADR negatif) dikeluarkan dari 119.390 baris mentah menjadi 119.209 baris valid; 40.141 baris berprofil identik dipertahankan sebagai representasi pemesanan multi-kamar/grup; satuan ADR diasumsikan Euro (€) sesuai konteks properti Portugal; seluruh pola statistik menunjukkan asosiasi deskriptif, bukan hubungan kausal.
          </p>
        </footer>
      </main>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (val: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium text-slate-400">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-700/90 bg-[#090f1d] px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

function KpiCard({
  title,
  value,
  sub,
  accent,
  icon,
}: {
  title: string;
  value: string;
  sub: string;
  accent: "sky" | "emerald" | "rose" | "amber";
  icon: React.ReactNode;
}) {
  const accentRing = {
    sky: "border-sky-500/20 hover:border-sky-500/40",
    emerald: "border-emerald-500/20 hover:border-emerald-500/40",
    rose: "border-rose-500/20 hover:border-rose-500/40",
    amber: "border-amber-500/20 hover:border-amber-500/40",
  }[accent];

  return (
    <div
      className={`rounded-2xl border bg-[#0e1525] p-4 flex flex-col justify-between gap-2 transition ${accentRing}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-400">{title}</span>
        <span className="rounded-lg bg-slate-800/80 p-1.5">{icon}</span>
      </div>
      <div className="text-xl font-bold tracking-tight text-white">{value}</div>
      <div className="text-[11px] text-slate-400 leading-snug">{sub}</div>
    </div>
  );
}
