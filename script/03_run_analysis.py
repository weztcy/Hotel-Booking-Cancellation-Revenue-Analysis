"""Stage 6 & 7: Exploratory Data Analysis and Statistical Analysis."""

from pathlib import Path
import json
import pandas as pd
import numpy as np
from scipy import stats

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "dataset" / "hotel_bookings_transformed.csv"
OUT_PATH = ROOT / "scripts" / "analysis_results.json"


def cramers_v(confusion_matrix: pd.DataFrame) -> dict:
    chi2, p_val, dof, _ = stats.chi2_contingency(confusion_matrix)
    n = confusion_matrix.to_numpy().sum()
    min_dim = min(confusion_matrix.shape) - 1
    v = np.sqrt(chi2 / (n * min_dim)) if min_dim > 0 and n > 0 else 0.0
    return {
        "chi2": round(float(chi2), 2),
        "dof": int(dof),
        "p_value": float(p_val),
        "cramers_v": round(float(v), 4),
    }


def summarize_group(df: pd.DataFrame, group_col: str, order: list | None = None) -> list[dict]:
    grouped = (
        df.groupby(group_col, observed=False)
        .agg(
            bookings=("is_canceled", "count"),
            canceled=("is_canceled", "sum"),
            realized_bookings=("is_canceled", lambda s: int((s == 0).sum())),
            cancel_rate=("is_canceled", lambda s: round(float(s.mean() * 100), 2)),
            avg_adr=("adr", lambda s: round(float(s.mean()), 2)),
            median_adr=("adr", lambda s: round(float(s.median()), 2)),
            avg_lead_time=("lead_time", lambda s: round(float(s.mean()), 1)),
            median_lead_time=("lead_time", lambda s: round(float(s.median()), 1)),
            avg_nights=("total_nights", lambda s: round(float(s.mean()), 2)),
            gross_value=("estimated_booking_value", lambda s: round(float(s.sum()), 2)),
            realized_revenue=("realized_revenue", lambda s: round(float(s.sum()), 2)),
            lost_revenue=("lost_revenue_canceled", lambda s: round(float(s.sum()), 2)),
        )
        .reset_index()
    )
    total_bookings = len(df)
    total_lost = df["lost_revenue_canceled"].sum()
    grouped["booking_share_pct"] = (grouped["bookings"] / total_bookings * 100).round(2)
    grouped["lost_rev_share_pct"] = (
        (grouped["lost_revenue"] / total_lost * 100).round(2) if total_lost > 0 else 0.0
    )
    if order is not None:
        cat_order = {k: i for i, k in enumerate(order)}
        grouped["_ord"] = grouped[group_col].map(cat_order).fillna(999)
        grouped = grouped.sort_values("_ord").drop(columns=["_ord"])
    else:
        grouped = grouped.sort_values("bookings", ascending=False)
    return grouped.to_dict(orient="records")


def run_analysis() -> dict:
    df = pd.read_csv(DATA_PATH)
    total_bookings = int(len(df))
    canceled_bookings = int(df["is_canceled"].sum())
    realized_bookings = total_bookings - canceled_bookings

    # Core KPIs
    kpis = {
        "total_bookings": total_bookings,
        "canceled_bookings": canceled_bookings,
        "realized_bookings": realized_bookings,
        "no_show_bookings": int((df["reservation_status"] == "No-Show").sum()),
        "cancellation_rate_pct": round(float(df["is_canceled"].mean() * 100), 2),
        "no_show_rate_of_canceled_pct": round(
            float((df["reservation_status"] == "No-Show").sum() / canceled_bookings * 100), 2
        ),
        "gross_potential_revenue": round(float(df["estimated_booking_value"].sum()), 2),
        "realized_revenue": round(float(df["realized_revenue"].sum()), 2),
        "lost_revenue_canceled": round(float(df["lost_revenue_canceled"].sum()), 2),
        "revenue_realization_rate_pct": round(
            float(df["realized_revenue"].sum() / df["estimated_booking_value"].sum() * 100), 2
        ),
        "avg_adr_all": round(float(df["adr"].mean()), 2),
        "median_adr_all": round(float(df["adr"].median()), 2),
        "avg_adr_realized": round(float(df.loc[df["is_canceled"] == 0, "adr"].mean()), 2),
        "avg_adr_canceled": round(float(df.loc[df["is_canceled"] == 1, "adr"].mean()), 2),
        "avg_adr_no_extreme": round(float(df.loc[df["is_adr_extreme"] == 0, "adr"].mean()), 2),
        "avg_lead_time_all": round(float(df["lead_time"].mean()), 1),
        "median_lead_time_all": round(float(df["lead_time"].median()), 1),
        "avg_lead_time_realized": round(float(df.loc[df["is_canceled"] == 0, "lead_time"].mean()), 1),
        "avg_lead_time_canceled": round(float(df.loc[df["is_canceled"] == 1, "lead_time"].mean()), 1),
        "avg_stay_nights": round(float(df["total_nights"].mean()), 2),
        "total_room_nights_booked": int(df["total_nights"].sum()),
        "total_room_nights_realized": int(df.loc[df["is_canceled"] == 0, "total_nights"].sum()),
        "total_room_nights_lost": int(df.loc[df["is_canceled"] == 1, "total_nights"].sum()),
        "repeated_guest_rate_pct": round(float(df["is_repeated_guest"].mean() * 100), 2),
        "room_mismatch_rate_pct": round(float(df["is_room_mismatch"].mean() * 100), 2),
    }

    # Monthly trend overall and by hotel
    monthly_all = (
        df.groupby("arrival_year_month")
        .agg(
            bookings=("is_canceled", "count"),
            canceled=("is_canceled", "sum"),
            realized=("is_canceled", lambda s: int((s == 0).sum())),
            cancel_rate=("is_canceled", lambda s: round(float(s.mean() * 100), 2)),
            avg_adr=("adr", lambda s: round(float(s.mean()), 2)),
            realized_revenue=("realized_revenue", lambda s: round(float(s.sum()), 2)),
            lost_revenue=("lost_revenue_canceled", lambda s: round(float(s.sum()), 2)),
            gross_value=("estimated_booking_value", lambda s: round(float(s.sum()), 2)),
        )
        .reset_index()
        .sort_values("arrival_year_month")
        .to_dict(orient="records")
    )

    # Monthly by hotel
    monthly_by_hotel = (
        df.groupby(["arrival_year_month", "hotel"])
        .agg(
            bookings=("is_canceled", "count"),
            cancel_rate=("is_canceled", lambda s: round(float(s.mean() * 100), 2)),
            avg_adr=("adr", lambda s: round(float(s.mean()), 2)),
            realized_revenue=("realized_revenue", lambda s: round(float(s.sum()), 2)),
            lost_revenue=("lost_revenue_canceled", lambda s: round(float(s.sum()), 2)),
        )
        .reset_index()
        .sort_values(["arrival_year_month", "hotel"])
        .to_dict(orient="records")
    )

    # Seasonality across 12 calendar months (aggregated across 2015-2017; note Jul-Aug have 3 years, others 2 years)
    month_order = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    ]
    seasonality = summarize_group(df, "arrival_date_month", order=month_order)

    # Breakdowns
    by_hotel = summarize_group(df, "hotel")
    by_year = summarize_group(df, "arrival_date_year", order=[2015, 2016, 2017])
    by_market_segment = summarize_group(df, "market_segment")
    by_distribution_channel = summarize_group(df, "distribution_channel")
    by_deposit_type = summarize_group(df, "deposit_type")
    by_customer_type = summarize_group(df, "customer_type")
    by_lead_time_bucket = summarize_group(
        df,
        "lead_time_bucket",
        order=["0-7 hari", "8-30 hari", "31-90 hari", "91-180 hari", "181-365 hari", ">365 hari"],
    )
    by_stay_bucket = summarize_group(
        df,
        "stay_duration_bucket",
        order=["0 malam", "1-2 malam", "3-5 malam", "6-10 malam", ">10 malam"],
    )
    by_adr_bucket = summarize_group(
        df,
        "adr_bucket",
        order=["0 (Gratis)", ">0-75", ">75-120", ">120-200", ">200"],
    )
    by_room_mismatch = summarize_group(df, "is_room_mismatch", order=[0, 1])
    by_repeated_guest = summarize_group(df, "is_repeated_guest", order=[0, 1])
    by_special_requests = summarize_group(df, "total_of_special_requests", order=[0, 1, 2, 3, 4, 5])
    by_domestic = summarize_group(df, "is_domestic_prt")
    by_country_top10 = summarize_group(df, "country")[:10]
    by_reserved_room = summarize_group(df, "reserved_room_type")
    by_meal = summarize_group(df, "meal")

    # Cross-tab: hotel x market_segment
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

    # Cross-tab: market_segment x deposit_type
    segment_deposit = (
        df.groupby(["market_segment", "deposit_type"])
        .agg(
            bookings=("is_canceled", "count"),
            cancel_rate=("is_canceled", lambda s: round(float(s.mean() * 100), 2)),
            lost_revenue=("lost_revenue_canceled", lambda s: round(float(s.sum()), 2)),
        )
        .reset_index()
        .sort_values("bookings", ascending=False)
        .to_dict(orient="records")
    )

    # Statistical tests (Stage 7)
    chi_tests = {
        "hotel": cramers_v(pd.crosstab(df["hotel"], df["is_canceled"])),
        "deposit_type": cramers_v(pd.crosstab(df["deposit_type"], df["is_canceled"])),
        "market_segment": cramers_v(pd.crosstab(df["market_segment"], df["is_canceled"])),
        "lead_time_bucket": cramers_v(pd.crosstab(df["lead_time_bucket"], df["is_canceled"])),
        "is_room_mismatch": cramers_v(pd.crosstab(df["is_room_mismatch"], df["is_canceled"])),
        "is_repeated_guest": cramers_v(pd.crosstab(df["is_repeated_guest"], df["is_canceled"])),
        "has_special_requests": cramers_v(pd.crosstab(df["has_special_requests"], df["is_canceled"])),
        "is_domestic_prt": cramers_v(pd.crosstab(df["is_domestic_prt"], df["is_canceled"])),
        "customer_type": cramers_v(pd.crosstab(df["customer_type"], df["is_canceled"])),
    }

    # Numeric Mann-Whitney U and Spearman correlations with is_canceled
    numeric_drivers = [
        "lead_time", "adr", "total_nights", "total_guests",
        "total_of_special_requests", "previous_cancellations",
        "booking_changes", "days_in_waiting_list", "required_car_parking_spaces",
    ]
    numeric_tests = []
    canceled_grp = df[df["is_canceled"] == 1]
    realized_grp = df[df["is_canceled"] == 0]
    for col in numeric_drivers:
        u_stat, u_p = stats.mannwhitneyu(canceled_grp[col], realized_grp[col], alternative="two-sided")
        rho, sp_p = stats.spearmanr(df[col], df["is_canceled"])
        pearson_r, pe_p = stats.pearsonr(df[col], df["is_canceled"])
        numeric_tests.append({
            "variable": col,
            "mean_realized": round(float(realized_grp[col].mean()), 3),
            "median_realized": round(float(realized_grp[col].median()), 3),
            "mean_canceled": round(float(canceled_grp[col].mean()), 3),
            "median_canceled": round(float(canceled_grp[col].median()), 3),
            "mann_whitney_p": float(u_p),
            "spearman_rho": round(float(rho), 4),
            "spearman_p": float(sp_p),
            "pearson_r": round(float(pearson_r), 4),
        })

    # Correlation matrix among key numeric variables
    corr_cols = [
        "is_canceled", "lead_time", "adr", "total_nights", "total_guests",
        "total_of_special_requests", "previous_cancellations", "booking_changes",
        "is_repeated_guest", "is_room_mismatch", "required_car_parking_spaces",
    ]
    corr_matrix = df[corr_cols].corr(method="spearman").round(4).to_dict()

    # Cancellation lead-time before arrival distribution (for canceled bookings only)
    canceled_lead = df.loc[df["is_canceled"] == 1, "days_before_arrival_status"]
    canceled_timing = {
        "count": int(len(canceled_lead)),
        "mean_days_before_arrival": round(float(canceled_lead.mean()), 1),
        "median_days_before_arrival": round(float(canceled_lead.median()), 1),
        "p25_days_before_arrival": round(float(canceled_lead.quantile(0.25)), 1),
        "p75_days_before_arrival": round(float(canceled_lead.quantile(0.75)), 1),
        "same_day_or_after_arrival_count": int((canceled_lead <= 0).sum()),
        "within_7_days_count": int(((canceled_lead >= 0) & (canceled_lead <= 7)).sum()),
        "within_30_days_count": int(((canceled_lead >= 0) & (canceled_lead <= 30)).sum()),
    }

    # Distribution stats for EDA histograms (binned counts)
    lead_hist_bins = [0, 7, 14, 30, 60, 90, 120, 180, 270, 365, 800]
    lead_hist_labels = ["0-7", "8-14", "15-30", "31-60", "61-90", "91-120", "121-180", "181-270", "271-365", ">365"]
    lead_binned = pd.cut(df["lead_time"], bins=[-1] + lead_hist_bins[1:], labels=lead_hist_labels)
    lead_dist = (
        df.assign(bin=lead_binned)
        .groupby("bin", observed=False)
        .agg(
            total=("is_canceled", "count"),
            realized=("is_canceled", lambda s: int((s == 0).sum())),
            canceled=("is_canceled", "sum"),
            cancel_rate=("is_canceled", lambda s: round(float(s.mean() * 100), 2)),
        )
        .reset_index()
        .to_dict(orient="records")
    )

    adr_hist_bins = [-1, 0, 50, 75, 100, 125, 150, 200, 300, 6000]
    adr_hist_labels = ["0", "1-50", "51-75", "76-100", "101-125", "126-150", "151-200", "201-300", ">300"]
    adr_binned = pd.cut(df["adr"], bins=adr_hist_bins, labels=adr_hist_labels)
    adr_dist = (
        df.assign(bin=adr_binned)
        .groupby("bin", observed=False)
        .agg(
            total=("is_canceled", "count"),
            realized=("is_canceled", lambda s: int((s == 0).sum())),
            canceled=("is_canceled", "sum"),
            cancel_rate=("is_canceled", lambda s: round(float(s.mean() * 100), 2)),
        )
        .reset_index()
        .to_dict(orient="records")
    )

    # Duplicate profile sensitivity check
    dup_sensitivity = summarize_group(df, "is_duplicate_profile", order=[0, 1])

    results = {
        "kpis": kpis,
        "monthly_all": monthly_all,
        "monthly_by_hotel": monthly_by_hotel,
        "seasonality_month": seasonality,
        "by_hotel": by_hotel,
        "by_year": by_year,
        "by_market_segment": by_market_segment,
        "by_distribution_channel": by_distribution_channel,
        "by_deposit_type": by_deposit_type,
        "by_customer_type": by_customer_type,
        "by_lead_time_bucket": by_lead_time_bucket,
        "by_stay_bucket": by_stay_bucket,
        "by_adr_bucket": by_adr_bucket,
        "by_room_mismatch": by_room_mismatch,
        "by_repeated_guest": by_repeated_guest,
        "by_special_requests": by_special_requests,
        "by_domestic": by_domestic,
        "by_country_top10": by_country_top10,
        "by_reserved_room": by_reserved_room,
        "by_meal": by_meal,
        "hotel_segment": hotel_segment,
        "segment_deposit": segment_deposit,
        "chi_square_tests": chi_tests,
        "numeric_tests": numeric_tests,
        "spearman_corr_matrix": corr_matrix,
        "canceled_timing": canceled_timing,
        "lead_time_histogram": lead_dist,
        "adr_histogram": adr_dist,
        "duplicate_profile_sensitivity": dup_sensitivity,
    }

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)

    print("Saved analysis results to", OUT_PATH)
    print("KPIs:", json.dumps(kpis, indent=2))
    return results


if __name__ == "__main__":
    run_analysis()
