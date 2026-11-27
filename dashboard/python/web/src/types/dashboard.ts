export interface FilterOptions {
  hotels: string[];
  years: string[];
  market_segments: string[];
  deposit_types: string[];
  customer_types: string[];
  origins: string[];
  period: {
    start: string;
    end: string;
  };
  total_records: number;
}

export interface ActiveFilters {
  hotel: string;
  year: string;
  market_segment: string;
  deposit_type: string;
  customer_type: string;
  origin: string;
}

export interface KpiSummary {
  total_bookings: number;
  canceled_bookings: number;
  realized_bookings: number;
  no_show_bookings: number;
  cancellation_rate_pct: number;
  gross_potential_revenue: number;
  realized_revenue: number;
  lost_revenue_canceled: number;
  revenue_realization_rate_pct: number;
  avg_adr: number;
  median_adr: number;
  avg_adr_realized: number;
  avg_adr_canceled: number;
  avg_lead_time: number;
  avg_lead_time_realized: number;
  avg_lead_time_canceled: number;
  avg_nights: number;
  total_room_nights: number;
  repeated_guest_rate_pct: number;
}

export interface MonthlyPoint {
  arrival_year_month: string;
  bookings: number;
  canceled: number;
  realized: number;
  cancel_rate: number;
  avg_adr: number;
  realized_revenue: number;
  lost_revenue: number;
  city_cancel_rate: number | null;
  resort_cancel_rate: number | null;
  city_adr: number | null;
  resort_adr: number | null;
}

export interface GroupRow {
  label: string | number;
  short_label?: string;
  bookings: number;
  canceled: number;
  realized: number;
  cancel_rate: number;
  avg_adr: number;
  avg_lead_time: number;
  avg_nights: number;
  gross_value: number;
  realized_revenue: number;
  lost_revenue: number;
  share_pct: number;
  lost_share_pct: number;
}

export interface HotelSegmentRow {
  hotel: string;
  market_segment: string;
  bookings: number;
  cancel_rate: number;
  avg_adr: number;
  realized_revenue: number;
  lost_revenue: number;
}

export interface DashboardResponse {
  empty: boolean;
  kpis: KpiSummary;
  monthly_trend: MonthlyPoint[];
  seasonality: GroupRow[];
  by_hotel: GroupRow[];
  by_market_segment: GroupRow[];
  by_deposit_type: GroupRow[];
  by_lead_time_bucket: GroupRow[];
  by_adr_bucket: GroupRow[];
  by_special_requests: GroupRow[];
  by_origin: GroupRow[];
  by_country_top8: GroupRow[];
  by_customer_type: GroupRow[];
  hotel_segment_matrix: HotelSegmentRow[];
}

export interface BookingRow {
  hotel: string;
  arrival_date: string;
  reservation_status: string;
  is_canceled: number;
  market_segment: string;
  deposit_type: string;
  customer_type: string;
  country: string;
  lead_time: number;
  total_nights: number;
  total_guests: number;
  adr: number;
  estimated_booking_value: number;
  total_of_special_requests: number;
}

export interface BookingsResponse {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  rows: BookingRow[];
}
