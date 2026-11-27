"""Stage 2 & 3: Comprehensive dataset understanding and data quality profiling."""

from pathlib import Path
import json
import pandas as pd
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RAW_PATH = ROOT / "dataset" / "hotel_bookings.csv"
OUT_JSON = ROOT / "scripts" / "profiling_summary.json"

df = pd.read_csv(RAW_PATH)

# Build arrival date to check coverage
month_map = {
    "January": 1, "February": 2, "March": 3, "April": 4,
    "May": 5, "June": 6, "July": 7, "August": 8,
    "September": 9, "October": 10, "November": 11, "December": 12,
}
arrival_month_num = df["arrival_date_month"].map(month_map)
arrival_date = pd.to_datetime(
    dict(
        year=df["arrival_date_year"],
        month=arrival_month_num,
        day=df["arrival_date_day_of_month"],
    ),
    errors="coerce",
)
res_status_date = pd.to_datetime(df["reservation_status_date"], errors="coerce")

total_guests = df["adults"].fillna(0) + df["children"].fillna(0) + df["babies"].fillna(0)
total_nights = df["stays_in_weekend_nights"] + df["stays_in_week_nights"]

# Exact duplicates
dup_exact_count = int(df.duplicated(keep="first").sum())
dup_all_rows_count = int(df.duplicated(keep=False).sum())

# Column profile
col_profiles = []
for col in df.columns:
    s = df[col]
    null_cnt = int(s.isnull().sum())
    null_pct = round(null_cnt / len(df) * 100, 4)
    nunique = int(s.nunique(dropna=True))
    dtype = str(s.dtype)
    info = {
        "column": col,
        "dtype": dtype,
        "non_null": int(s.notnull().sum()),
        "null_count": null_cnt,
        "null_pct": null_pct,
        "nunique": nunique,
    }
    if pd.api.types.is_numeric_dtype(s):
        desc = s.describe(percentiles=[0.01, 0.05, 0.25, 0.5, 0.75, 0.95, 0.99])
        q1, q3 = float(desc["25%"]), float(desc["75%"])
        iqr = q3 - q1
        lower, upper = q1 - 1.5 * iqr, q3 + 1.5 * iqr
        iqr_outliers = int(((s < lower) | (s > upper)).sum())
        info.update({
            "min": float(desc["min"]),
            "p01": float(desc["1%"]),
            "p25": q1,
            "median": float(desc["50%"]),
            "mean": round(float(desc["mean"]), 4),
            "std": round(float(desc["std"]), 4),
            "p75": q3,
            "p95": float(desc["95%"]),
            "p99": float(desc["99%"]),
            "max": float(desc["max"]),
            "iqr_lower": round(lower, 4),
            "iqr_upper": round(upper, 4),
            "iqr_outliers": iqr_outliers,
            "iqr_outlier_pct": round(iqr_outliers / len(df) * 100, 4),
            "negative_count": int((s < 0).sum()),
            "zero_count": int((s == 0).sum()),
        })
    else:
        top_vals = s.value_counts(dropna=False).head(10).to_dict()
        info["top_values"] = {str(k): int(v) for k, v in top_vals.items()}
    col_profiles.append(info)

# Specific domain checks
checks = {
    "shape": list(df.shape),
    "file_size_bytes": RAW_PATH.stat().st_size,
    "arrival_date_min": str(arrival_date.min().date()),
    "arrival_date_max": str(arrival_date.max().date()),
    "arrival_date_invalid": int(arrival_date.isnull().sum()),
    "res_status_date_min": str(res_status_date.min().date()),
    "res_status_date_max": str(res_status_date.max().date()),
    "res_status_date_invalid": int(res_status_date.isnull().sum()),
    "year_month_counts": (
        df.assign(ym=df["arrival_date_year"].astype(str) + "-" + arrival_month_num.astype(str).str.zfill(2))
        ["ym"].value_counts().sort_index().to_dict()
    ),
    "exact_duplicate_rows_extra": dup_exact_count,
    "exact_duplicate_rows_involved": dup_all_rows_count,
    "zero_total_guests_rows": int((total_guests == 0).sum()),
    "zero_total_nights_rows": int((total_nights == 0).sum()),
    "zero_guests_and_zero_nights": int(((total_guests == 0) & (total_nights == 0)).sum()),
    "adr_negative_rows": int((df["adr"] < 0).sum()),
    "adr_zero_rows": int((df["adr"] == 0).sum()),
    "adr_gt_1000_rows": int((df["adr"] > 1000).sum()),
    "adr_gt_500_rows": int((df["adr"] > 500).sum()),
    "adr_max_details": df.loc[df["adr"] > 1000, ["hotel", "is_canceled", "arrival_date_year", "arrival_date_month", "market_segment", "adr", "stays_in_weekend_nights", "stays_in_week_nights"]].to_dict(orient="records"),
    "adr_negative_details": df.loc[df["adr"] < 0, ["hotel", "is_canceled", "arrival_date_year", "arrival_date_month", "market_segment", "adr", "stays_in_weekend_nights", "stays_in_week_nights"]].to_dict(orient="records"),
    "meal_undefined_count": int((df["meal"] == "Undefined").sum()),
    "market_segment_undefined_count": int((df["market_segment"] == "Undefined").sum()),
    "dist_channel_undefined_count": int((df["distribution_channel"] == "Undefined").sum()),
    "is_canceled_vs_reservation_status": pd.crosstab(df["is_canceled"], df["reservation_status"]).to_dict(),
    "hotel_counts": df["hotel"].value_counts().to_dict(),
    "cancel_overall_rate": round(float(df["is_canceled"].mean() * 100), 4),
    "res_status_after_arrival_non_canceled": int(((df["is_canceled"] == 0) & (res_status_date < arrival_date)).sum()),
    "res_status_after_arrival_canceled": int(((df["is_canceled"] == 1) & (res_status_date > arrival_date)).sum()),
    "columns": col_profiles,
}

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump(checks, f, indent=2)

print("Saved profiling summary to", OUT_JSON)
print("Shape:", checks["shape"])
print("Arrival range:", checks["arrival_date_min"], "to", checks["arrival_date_max"])
print("Res status range:", checks["res_status_date_min"], "to", checks["res_status_date_max"])
print("Exact duplicates (extra):", dup_exact_count, "involved:", dup_all_rows_count)
print("Zero guests:", checks["zero_total_guests_rows"], "Zero nights:", checks["zero_total_nights_rows"])
print("ADR < 0:", checks["adr_negative_rows"], "ADR == 0:", checks["adr_zero_rows"], "ADR > 1000:", checks["adr_gt_1000_rows"])
print("Undefined meal:", checks["meal_undefined_count"], "market_segment:", checks["market_segment_undefined_count"], "dist_channel:", checks["dist_channel_undefined_count"])
print("Crosstab is_canceled vs reservation_status:", checks["is_canceled_vs_reservation_status"])
