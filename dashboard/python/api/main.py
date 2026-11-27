"""FastAPI analytics service serving dynamically computed hotel booking metrics."""

from functools import lru_cache
from pathlib import Path
from typing import Optional
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).resolve().parents[3]
DATA_PATH = ROOT_DIR / "dataset" / "hotel_bookings_transformed.csv"

app = FastAPI(
    title="Hotel Booking Cancellation & Revenue Analysis Service",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONTH_ORDER = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
]
MONTH_LABELS_ID = {
    "January": "Jan", "February": "Feb", "March": "Mar", "April": "Apr",
    "May": "Mei", "June": "Jun", "July": "Jul", "August": "Agu",
    "September": "Sep", "October": "Okt", "November": "Nov", "December": "Des",
}
LEAD_BUCKET_ORDER = [
    "0-7 hari", "8-30 hari", "31-90 hari", "91-180 hari", "181-365 hari", ">365 hari"
]
ADR_BUCKET_ORDER = ["0 (Gratis)", ">0-75", ">75-120", ">120-200", ">200"]


@lru_cache(maxsize=1)
def load_dataset() -> pd.DataFrame:
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Transformed dataset not found at {DATA_PATH}")
    return pd.read_csv(DATA_PATH)


def apply_filters(
    df: pd.DataFrame,
    hotel: Optional[str],
    year: Optional[str],
    market_segment: Optional[str],
    deposit_type: Optional[str],
    customer_type: Optional[str],
    origin: Optional[str],
) -> pd.DataFrame:
    mask = pd.Series(True, index=df.index)
    if hotel and hotel != "Semua":
        mask &= df["hotel"] == hotel
    if year and year != "Semua":
        mask &= df["arrival_date_year"] == int(year)
    if market_segment and market_segment != "Semua":
        mask &= df["market_segment"] == market_segment
    if deposit_type and deposit_type != "Semua":
        mask &= df["deposit_type"] == deposit_type
    if customer_type and customer_type != "Semua":
        mask &= df["customer_type"] == customer_type
    if origin and origin != "Semua":
        mask &= df["is_domestic_prt"] == origin
    return df.loc[mask]


def aggregate_group(
    df: pd.DataFrame, col: str, order: Optional[list] = None, limit: Optional[int] = None
) -> list[dict]:
    if df.empty:
        return []
    grouped = (
        df.groupby(col, observed=False)
        .agg(
            bookings=("is_canceled", "count"),
            canceled=("is_canceled", "sum"),
            realized=("is_canceled", lambda s: int((s == 0).sum())),
            cancel_rate=("is_canceled", lambda s: round(float(s.mean() * 100), 2)),
            avg_adr=("adr", lambda s: round(float(s.mean()), 2)),
            avg_lead_time=("lead_time", lambda s: round(float(s.mean()), 1)),
            avg_nights=("total_nights", lambda s: round(float(s.mean()), 2)),
            gross_value=("estimated_booking_value", lambda s: round(float(s.sum()), 2)),
            realized_revenue=("realized_revenue", lambda s: round(float(s.sum()), 2)),
            lost_revenue=("lost_revenue_canceled", lambda s: round(float(s.sum()), 2)),
        )
        .reset_index()
    )
    total_b = len(df)
    total_lost = float(df["lost_revenue_canceled"].sum())
    grouped["share_pct"] = (grouped["bookings"] / total_b * 100).round(2)
    grouped["lost_share_pct"] = (
        (grouped["lost_revenue"] / total_lost * 100).round(2) if total_lost > 0 else 0.0
    )
    if order is not None:
        order_map = {v: i for i, v in enumerate(order)}
        grouped["_ord"] = grouped[col].map(order_map).fillna(999)
        grouped = grouped.sort_values("_ord").drop(columns=["_ord"])
    else:
        grouped = grouped.sort_values("bookings", ascending=False)
    if limit:
        grouped = grouped.head(limit)
    return grouped.rename(columns={col: "label"}).to_dict(orient="records")


@app.get("/api/health")
def health():
    df = load_dataset()
    return {"status": "ok", "records": int(len(df))}


@app.get("/api/filters")
def get_filters():
    df = load_dataset()
    return {
        "hotels": ["Semua"] + sorted(df["hotel"].unique().tolist()),
        "years": ["Semua"] + [str(y) for y in sorted(df["arrival_date_year"].unique().tolist())],
        "market_segments": ["Semua"] + df["market_segment"].value_counts().index.tolist(),
        "deposit_types": ["Semua"] + df["deposit_type"].value_counts().index.tolist(),
        "customer_types": ["Semua"] + df["customer_type"].value_counts().index.tolist(),
        "origins": ["Semua", "Domestik (PRT)", "Internasional", "Tidak Diketahui"],
        "period": {
            "start": str(df["arrival_date"].min()),
            "end": str(df["arrival_date"].max()),
        },
        "total_records": int(len(df)),
    }


@app.get("/api/dashboard")
def get_dashboard(
    hotel: Optional[str] = Query(default="Semua"),
    year: Optional[str] = Query(default="Semua"),
    market_segment: Optional[str] = Query(default="Semua"),
    deposit_type: Optional[str] = Query(default="Semua"),
    customer_type: Optional[str] = Query(default="Semua"),
    origin: Optional[str] = Query(default="Semua"),
):
    try:
        raw = load_dataset()
        df = apply_filters(raw, hotel, year, market_segment, deposit_type, customer_type, origin)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=f"Parameter filter tidak valid: {exc}") from exc

    if df.empty:
        return {
            "empty": True,
            "kpis": {
                "total_bookings": 0,
                "canceled_bookings": 0,
                "realized_bookings": 0,
                "no_show_bookings": 0,
                "cancellation_rate_pct": 0.0,
                "gross_potential_revenue": 0.0,
                "realized_revenue": 0.0,
                "lost_revenue_canceled": 0.0,
                "revenue_realization_rate_pct": 0.0,
                "avg_adr": 0.0,
                "median_adr": 0.0,
                "avg_lead_time": 0.0,
                "avg_nights": 0.0,
                "total_room_nights": 0,
                "repeated_guest_rate_pct": 0.0,
            },
            "monthly_trend": [],
            "seasonality": [],
            "by_hotel": [],
            "by_market_segment": [],
            "by_deposit_type": [],
            "by_lead_time_bucket": [],
            "by_adr_bucket": [],
            "by_special_requests": [],
            "by_origin": [],
            "by_country_top8": [],
            "by_customer_type": [],
            "hotel_segment_matrix": [],
        }

    total_bookings = int(len(df))
    canceled = int(df["is_canceled"].sum())
    realized = total_bookings - canceled
    gross_val = float(df["estimated_booking_value"].sum())
    realized_rev = float(df["realized_revenue"].sum())
    lost_rev = float(df["lost_revenue_canceled"].sum())

    kpis = {
        "total_bookings": total_bookings,
        "canceled_bookings": canceled,
        "realized_bookings": realized,
        "no_show_bookings": int((df["reservation_status"] == "No-Show").sum()),
        "cancellation_rate_pct": round(float(df["is_canceled"].mean() * 100), 2),
        "gross_potential_revenue": round(gross_val, 2),
        "realized_revenue": round(realized_rev, 2),
        "lost_revenue_canceled": round(lost_rev, 2),
        "revenue_realization_rate_pct": round((realized_rev / gross_val * 100) if gross_val > 0 else 0.0, 2),
        "avg_adr": round(float(df["adr"].mean()), 2),
        "median_adr": round(float(df["adr"].median()), 2),
        "avg_adr_realized": round(float(df.loc[df["is_canceled"] == 0, "adr"].mean()), 2) if realized > 0 else 0.0,
        "avg_adr_canceled": round(float(df.loc[df["is_canceled"] == 1, "adr"].mean()), 2) if canceled > 0 else 0.0,
        "avg_lead_time": round(float(df["lead_time"].mean()), 1),
        "avg_lead_time_realized": round(float(df.loc[df["is_canceled"] == 0, "lead_time"].mean()), 1) if realized > 0 else 0.0,
        "avg_lead_time_canceled": round(float(df.loc[df["is_canceled"] == 1, "lead_time"].mean()), 1) if canceled > 0 else 0.0,
        "avg_nights": round(float(df["total_nights"].mean()), 2),
        "total_room_nights": int(df["total_nights"].sum()),
        "repeated_guest_rate_pct": round(float(df["is_repeated_guest"].mean() * 100), 2),
    }

    monthly_df = (
        df.groupby("arrival_year_month")
        .agg(
            bookings=("is_canceled", "count"),
            canceled=("is_canceled", "sum"),
            realized=("is_canceled", lambda s: int((s == 0).sum())),
            cancel_rate=("is_canceled", lambda s: round(float(s.mean() * 100), 2)),
            avg_adr=("adr", lambda s: round(float(s.mean()), 2)),
            realized_revenue=("realized_revenue", lambda s: round(float(s.sum()), 2)),
            lost_revenue=("lost_revenue_canceled", lambda s: round(float(s.sum()), 2)),
        )
        .reset_index()
        .sort_values("arrival_year_month")
    )

    # Monthly cancel rate pivot by hotel for comparative line
    hotel_month = (
        df.groupby(["arrival_year_month", "hotel"])
        .agg(
            cancel_rate=("is_canceled", lambda s: round(float(s.mean() * 100), 2)),
            avg_adr=("adr", lambda s: round(float(s.mean()), 2)),
        )
        .reset_index()
    )
    city_map = hotel_month[hotel_month["hotel"] == "City Hotel"].set_index("arrival_year_month").to_dict("index")
    resort_map = hotel_month[hotel_month["hotel"] == "Resort Hotel"].set_index("arrival_year_month").to_dict("index")
    monthly_trend = []
    for row in monthly_df.to_dict(orient="records"):
        ym = row["arrival_year_month"]
        row["city_cancel_rate"] = city_map.get(ym, {}).get("cancel_rate")
        row["resort_cancel_rate"] = resort_map.get(ym, {}).get("cancel_rate")
        row["city_adr"] = city_map.get(ym, {}).get("avg_adr")
        row["resort_adr"] = resort_map.get(ym, {}).get("avg_adr")
        monthly_trend.append(row)

    seasonality = aggregate_group(df, "arrival_date_month", order=MONTH_ORDER)
    for item in seasonality:
        item["short_label"] = MONTH_LABELS_ID.get(item["label"], item["label"][:3])

    hotel_segment = (
        df.groupby(["hotel", "market_segment"])
        .agg(
            bookings=("is_canceled", "count"),
            cancel_rate=("is_canceled", lambda s: round(float(s.mean() * 100), 2)),
            avg_adr=("adr", lambda s: round(float(s.mean()), 2)),
            realized_revenue=("realized_revenue", lambda s: round(float(s.sum()), 2)),
            lost_revenue=("lost_revenue_canceled", lambda s: round(float(s.sum()), 2)),
        )
        .reset_index()
        .sort_values(["hotel", "bookings"], ascending=[True, False])
        .to_dict(orient="records")
    )

    return {
        "empty": False,
        "kpis": kpis,
        "monthly_trend": monthly_trend,
        "seasonality": seasonality,
        "by_hotel": aggregate_group(df, "hotel"),
        "by_market_segment": aggregate_group(df, "market_segment"),
        "by_deposit_type": aggregate_group(df, "deposit_type"),
        "by_lead_time_bucket": aggregate_group(df, "lead_time_bucket", order=LEAD_BUCKET_ORDER),
        "by_adr_bucket": aggregate_group(df, "adr_bucket", order=ADR_BUCKET_ORDER),
        "by_special_requests": aggregate_group(df, "total_of_special_requests", order=[0, 1, 2, 3, 4, 5]),
        "by_origin": aggregate_group(df, "is_domestic_prt"),
        "by_country_top8": aggregate_group(df, "country", limit=8),
        "by_customer_type": aggregate_group(df, "customer_type"),
        "hotel_segment_matrix": hotel_segment,
    }


@app.get("/api/bookings")
def get_bookings(
    hotel: Optional[str] = Query(default="Semua"),
    year: Optional[str] = Query(default="Semua"),
    market_segment: Optional[str] = Query(default="Semua"),
    deposit_type: Optional[str] = Query(default="Semua"),
    customer_type: Optional[str] = Query(default="Semua"),
    origin: Optional[str] = Query(default="Semua"),
    status: Optional[str] = Query(default="Semua"),
    search: Optional[str] = Query(default=""),
    sort_by: Optional[str] = Query(default="estimated_booking_value"),
    sort_dir: Optional[str] = Query(default="desc"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=50),
):
    raw = load_dataset()
    df = apply_filters(raw, hotel, year, market_segment, deposit_type, customer_type, origin)
    if status == "Dibatalkan":
        df = df[df["is_canceled"] == 1]
    elif status == "Terealisasi":
        df = df[df["is_canceled"] == 0]

    if search and search.strip():
        q = search.strip().lower()
        df = df[
            df["country"].str.lower().str.contains(q, na=False)
            | df["market_segment"].str.lower().str.contains(q, na=False)
            | df["arrival_date"].str.contains(q, na=False)
            | df["reservation_status"].str.lower().str.contains(q, na=False)
        ]

    allowed_sorts = {
        "arrival_date", "lead_time", "adr", "total_nights",
        "estimated_booking_value", "is_canceled",
    }
    col = sort_by if sort_by in allowed_sorts else "estimated_booking_value"
    df = df.sort_values(col, ascending=(sort_dir == "asc"))

    total = int(len(df))
    start = (page - 1) * page_size
    end = start + page_size
    cols = [
        "hotel", "arrival_date", "reservation_status", "is_canceled",
        "market_segment", "deposit_type", "customer_type", "country",
        "lead_time", "total_nights", "total_guests", "adr",
        "estimated_booking_value", "total_of_special_requests",
    ]
    rows = df.iloc[start:end][cols].to_dict(orient="records")
    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total + page_size - 1) // page_size),
        "rows": rows,
    }
