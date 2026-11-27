"""Stage 4 & 5: Reproducible data cleaning and feature transformation."""

from pathlib import Path
import json
import pandas as pd
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RAW_PATH = ROOT / "dataset" / "hotel_bookings.csv"
CLEANED_PATH = ROOT / "dataset" / "hotel_bookings_cleaned.csv"
TRANSFORMED_PATH = ROOT / "dataset" / "hotel_bookings_transformed.csv"
SUMMARY_PATH = ROOT / "scripts" / "cleaning_transform_summary.json"

MONTH_MAP = {
    "January": 1, "February": 2, "March": 3, "April": 4,
    "May": 5, "June": 6, "July": 7, "August": 8,
    "September": 9, "October": 10, "November": 11, "December": 12,
}


def run_cleaning_and_transformation() -> dict:
    raw_df = pd.read_csv(RAW_PATH)
    raw_rows, raw_cols = raw_df.shape

    df = raw_df.copy()

    # 1. Missing values treatment
    children_nulls = int(df["children"].isnull().sum())
    df["children"] = df["children"].fillna(0).astype(int)

    country_nulls = int(df["country"].isnull().sum())
    df["country"] = df["country"].fillna("Unknown")

    # Preserve agent/company as nullable numeric IDs (structural missingness)
    agent_nulls = int(df["agent"].isnull().sum())
    company_nulls = int(df["company"].isnull().sum())

    # 2. Standardization
    meal_undefined_count = int((df["meal"] == "Undefined").sum())
    df["meal"] = df["meal"].replace({"Undefined": "SC"})

    # 3. Identify invalid rows (zero guests or negative ADR)
    total_guests_pre = df["adults"] + df["children"] + df["babies"]
    zero_guest_mask = total_guests_pre == 0
    neg_adr_mask = df["adr"] < 0
    invalid_mask = zero_guest_mask | neg_adr_mask

    zero_guest_count = int(zero_guest_mask.sum())
    neg_adr_count = int(neg_adr_mask.sum())
    total_removed = int(invalid_mask.sum())

    cleaned_df = df.loc[~invalid_mask].copy().reset_index(drop=True)

    # Save Stage 4 cleaned dataset (same 32 columns, cleaned values)
    cleaned_df.to_csv(CLEANED_PATH, index=False)

    # Stage 5: Data Transformation & Feature Engineering
    tdf = cleaned_df.copy()

    tdf["arrival_month_num"] = tdf["arrival_date_month"].map(MONTH_MAP)
    tdf["arrival_date"] = pd.to_datetime(
        dict(
            year=tdf["arrival_date_year"],
            month=tdf["arrival_month_num"],
            day=tdf["arrival_date_day_of_month"],
        )
    )
    tdf["arrival_year_month"] = tdf["arrival_date"].dt.strftime("%Y-%m")
    tdf["arrival_quarter"] = tdf["arrival_date"].dt.to_period("Q").astype(str)
    tdf["reservation_status_date_dt"] = pd.to_datetime(tdf["reservation_status_date"])
    tdf["days_before_arrival_status"] = (
        tdf["arrival_date"] - tdf["reservation_status_date_dt"]
    ).dt.days

    tdf["total_nights"] = tdf["stays_in_weekend_nights"] + tdf["stays_in_week_nights"]
    tdf["total_guests"] = tdf["adults"] + tdf["children"] + tdf["babies"]
    tdf["has_children_or_babies"] = ((tdf["children"] + tdf["babies"]) > 0).astype(int)

    # Financial metrics
    tdf["estimated_booking_value"] = (tdf["adr"] * tdf["total_nights"]).round(2)
    tdf["realized_revenue"] = np.where(
        tdf["is_canceled"] == 0, tdf["estimated_booking_value"], 0.0
    ).round(2)
    tdf["lost_revenue_canceled"] = np.where(
        tdf["is_canceled"] == 1, tdf["estimated_booking_value"], 0.0
    ).round(2)

    # Operational & behavioral flags
    tdf["is_room_mismatch"] = (
        tdf["reserved_room_type"] != tdf["assigned_room_type"]
    ).astype(int)
    tdf["has_agent"] = tdf["agent"].notnull().astype(int)
    tdf["has_company"] = tdf["company"].notnull().astype(int)
    tdf["has_special_requests"] = (tdf["total_of_special_requests"] > 0).astype(int)
    tdf["has_parking_request"] = (tdf["required_car_parking_spaces"] > 0).astype(int)
    tdf["has_booking_changes"] = (tdf["booking_changes"] > 0).astype(int)
    tdf["is_zero_nights"] = (tdf["total_nights"] == 0).astype(int)
    tdf["is_adr_extreme"] = (tdf["adr"] > 500).astype(int)
    tdf["is_duplicate_profile"] = cleaned_df.duplicated(keep=False).astype(int)
    tdf["is_domestic_prt"] = np.where(
        tdf["country"] == "PRT",
        "Domestik (PRT)",
        np.where(tdf["country"] == "Unknown", "Tidak Diketahui", "Internasional"),
    )

    # Categorical buckets
    tdf["lead_time_bucket"] = pd.cut(
        tdf["lead_time"],
        bins=[-1, 7, 30, 90, 180, 365, 10000],
        labels=["0-7 hari", "8-30 hari", "31-90 hari", "91-180 hari", "181-365 hari", ">365 hari"],
    ).astype(str)

    tdf["stay_duration_bucket"] = pd.cut(
        tdf["total_nights"],
        bins=[-1, 0, 2, 5, 10, 1000],
        labels=["0 malam", "1-2 malam", "3-5 malam", "6-10 malam", ">10 malam"],
    ).astype(str)

    tdf["adr_bucket"] = pd.cut(
        tdf["adr"],
        bins=[-1, 0, 75, 120, 200, 100000],
        labels=["0 (Gratis)", ">0-75", ">75-120", ">120-200", ">200"],
    ).astype(str)

    # Format dates back as ISO strings for CSV export
    tdf["arrival_date"] = tdf["arrival_date"].dt.strftime("%Y-%m-%d")
    tdf["reservation_status_date_dt"] = tdf["reservation_status_date_dt"].dt.strftime("%Y-%m-%d")

    tdf.to_csv(TRANSFORMED_PATH, index=False)

    summary = {
        "raw_rows": raw_rows,
        "raw_cols": raw_cols,
        "cleaning_actions": {
            "children_imputed_zero": children_nulls,
            "country_imputed_unknown": country_nulls,
            "agent_structural_nulls_preserved": agent_nulls,
            "company_structural_nulls_preserved": company_nulls,
            "meal_undefined_to_sc": meal_undefined_count,
            "zero_guest_rows_removed": zero_guest_count,
            "negative_adr_rows_removed": neg_adr_count,
            "total_invalid_rows_removed": total_removed,
            "exact_duplicate_profiles_retained_rows": int(tdf["is_duplicate_profile"].sum()),
            "exact_duplicate_extra_rows_in_cleaned": int(cleaned_df.duplicated(keep="first").sum()),
        },
        "cleaned_rows": int(len(cleaned_df)),
        "cleaned_cols": int(cleaned_df.shape[1]),
        "transformed_rows": int(len(tdf)),
        "transformed_cols": int(tdf.shape[1]),
        "validation": {
            "cleaned_nulls_children": int(cleaned_df["children"].isnull().sum()),
            "cleaned_nulls_country": int(cleaned_df["country"].isnull().sum()),
            "cleaned_min_adr": float(cleaned_df["adr"].min()),
            "cleaned_min_total_guests": int((cleaned_df["adults"] + cleaned_df["children"] + cleaned_df["babies"]).min()),
            "total_estimated_booking_value": round(float(tdf["estimated_booking_value"].sum()), 2),
            "total_realized_revenue": round(float(tdf["realized_revenue"].sum()), 2),
            "total_lost_revenue_canceled": round(float(tdf["lost_revenue_canceled"].sum()), 2),
            "reconciliation_diff": round(
                float(
                    tdf["estimated_booking_value"].sum()
                    - (tdf["realized_revenue"].sum() + tdf["lost_revenue_canceled"].sum())
                ),
                4,
            ),
        },
    }

    with open(SUMMARY_PATH, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    print(json.dumps(summary, indent=2))
    return summary


if __name__ == "__main__":
    run_cleaning_and_transformation()
