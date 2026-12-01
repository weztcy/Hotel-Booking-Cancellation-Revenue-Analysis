# Hotel Booking Cancellation & Revenue Analysis

![Project Banner](screenshots/banner.webp)

![Project Type](https://img.shields.io/badge/Project_Type-Code--Based_Analytics-blue)
![Primary Language](https://img.shields.io/badge/Primary_Language-Python-blue)
![Analytics Tools](https://img.shields.io/badge/Analytics_Tools-Pandas_%7C_NumPy_%7C_SciPy-orange)
![Data Processing](https://img.shields.io/badge/Data_Processing-Pandas_%7C_NumPy-informational)
![Visualization Tools](https://img.shields.io/badge/Visualization_Tools-Custom_SVG_Charts_%7C_Canva-purple)
![Dashboard Platform](https://img.shields.io/badge/Dashboard_Platform-FastAPI_%2B_Next.js-red)
![Dataset Format](https://img.shields.io/badge/Dataset_Format-CSV-green)
![Project Status](https://img.shields.io/badge/Project_Status-Completed-success)
![Project Year](https://img.shields.io/badge/Project_Year-2026-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Project Overview

Hotel Booking Cancellation & Revenue Analysis is a code-based data analytics project examining 119,390 Property Management System (PMS) booking records across a City Hotel and a Resort Hotel between July 2015 and August 2017. Through reproducible Python data cleaning, feature engineering, non-parametric statistical testing, an interactive FastAPI and Next.js analytics dashboard, and a 15-slide executive presentation, the project quantifies revenue leakage from cancellations and no-shows while identifying high-risk segments, deposit paradoxes, lead-time escalation curves, and guest commitment signals.

## Business Understanding

Hospitality inventory is strictly perishable: an unsold room night cannot be recovered once the arrival date passes. High booking flexibility across Online Travel Agencies (OTAs), offline tour operators, group blocks, and direct channels creates substantial operational volatility when reservations cancel close to arrival or result in no-shows. Establishing an evidence-based understanding of where and why potential revenue is lost enables revenue management, distribution, and front-office teams to calibrate deposit policies, release cutoffs, and channel migration incentives.

- **Core Business Problem:** Of 119,390 raw bookings, 37.04% end in cancellation or no-show (37.08% across 119,209 validated bookings), eroding €16.73M of the €42.71M gross potential revenue and distorting room allocation and pricing decisions.
- **Analytical Objectives:**
  - Quantify lost room-nights, realized revenue, and lost potential revenue overall and across City Hotel versus Resort Hotel properties.
  - Evaluate monthly arrival dynamics and seasonal Average Daily Rate (ADR) fluctuations across the 26-month observation window.
  - Identify which market segments, distribution channels, deposit types, lead-time buckets, and guest origins drive the largest share of cancellations and revenue loss.
  - Distinguish genuine guest commitment signals (special requests, booking modifications, repeated guests) from post-booking operational artifacts (room-type mismatch at check-in).
- **Key Analytical Questions:**
  - What are the overall cancellation rate, no-show volume, realized revenue, and lost potential revenue per property?
  - How do booking volume, cancellation rate, and ADR fluctuate across months and peak summer versus winter seasons?
  - Which combinations of market segment and deposit policy contribute disproportionately to lost revenue?
  - How strongly do deposit policy, lead time, guest origin, and special requests associate with cancellation probability?

## Dataset & Data Sources

The analysis is grounded in a single PMS booking transaction table stored as CSV, progressing deterministically from the raw source file to a validated cleaned dataset and an enriched analytical table with 25 engineered features. Values in `adr` are treated as Euro (€) based on the Portugal hotel context of the Hotel Booking Demand dataset, and years 2015 (6 months: July–December) and 2017 (8 months: January–August) represent partial calendar years.

| Dataset | Source | Period | Rows | Columns | Format |
|---|---|---|---|---|---|
| `hotel_bookings.csv` | PMS Hotel Booking Demand Archive (`dataset/hotel_bookings.csv`) | Jul 2015 – Aug 2017 | 119,390 | 32 | CSV |
| `hotel_bookings_cleaned.csv` | Stage 4 Output (`dataset/hotel_bookings_cleaned.csv`) | Jul 2015 – Aug 2017 | 119,209 | 32 | CSV |
| `hotel_bookings_transformed.csv` | Stage 5 Output (`dataset/hotel_bookings_transformed.csv`) | Jul 2015 – Aug 2017 | 119,209 | 57 | CSV |

## Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| Programming Language | Python | Core data profiling, cleaning, feature engineering, statistical testing, and backend API |
| Data Processing | Pandas, NumPy | Vectorized tabular transformations, missing-value handling, bucketing, and revenue reconciliation |
| Statistical Analysis | SciPy | Chi-Square tests of independence, Cramér's V effect sizes, Mann-Whitney U tests, and Spearman correlation |
| Backend API | FastAPI, Uvicorn, Pydantic | Dynamic filterable KPI, chart aggregation, and paginated reservation explorer endpoints |
| Interactive Dashboard | Next.js, React, TypeScript, Tailwind CSS | Dark-mode Single Page Application (SPA) with custom SVG charts and interactive slicers |
| Visual Export & QA | Playwright Core | Headless Chromium/Edge automation for high-DPI full-page and viewport PNG dashboard exports |
| Presentation Design | Canva | Executive 15-slide presentation authoring and export to PPTX and PDF deliverables |

## Analytical Workflow

The project follows the standardized 10-stage Data Analytics workflow, with every stage documented in detail inside `reports/` and backed by reproducible Python scripts and verified JSON outputs.

| No. | Workflow | Status | Documentation |
|---|---|---|---|
| 1 | Business Understanding | Mandatory (Completed) | [01. Business Understanding.md](reports/01.%20Business%20Understanding.md) |
| 2 | Data Understanding & Inspection | Mandatory (Completed) | [02. Data Understanding.md](reports/02.%20Data%20Understanding.md) |
| 3 | Data Profiling & Quality Assessment | Mandatory (Completed) | [03. Data Profiling & Quality Assessment.md](reports/03.%20Data%20Profiling%20%26%20Quality%20Assessment.md) |
| 4 | Data Cleaning | Conditional (Performed) | [04. Data Cleaning.md](reports/04.%20Data%20Cleaning.md) |
| 5 | Data Transformation & Preparation | Conditional (Performed) | [05. Data Transformation.md](reports/05.%20Data%20Transformation.md) |
| 6 | Exploratory Data Analysis (EDA) | Mandatory (Completed) | [06. Exploratory Data Analysis.md](reports/06.%20Exploratory%20Data%20Analysis.md) |
| 7 | Statistical Analysis | Conditional (Performed) | [07. Data Analysis.md](reports/07.%20Data%20Analysis.md) |
| 8 | Data Visualization | Mandatory (Completed) | [08. Data Visualization.md](reports/08.%20Data%20Visualization.md) |
| 9 | Insight Generation & Interpretation | Mandatory (Completed) | [09. Business Insights & Recommendations.md](reports/09.%20Business%20Insights%20%26%20Recommendations.md) |
| 10 | Reporting & Business Recommendation | Mandatory (Completed) | [10. Data Analysis Presentation.md](reports/10.%20Data%20Analysis%20Presentation.md) |

## Data Cleaning

Data cleaning follows a minimal destructive intervention policy implemented in `scripts/02_clean_and_transform.py`, preserving the raw CSV intact while removing only physically or accounting-invalid records and resolving non-structural missingness. Exact duplicate rows across all 32 columns (31,980 extra rows involving 40,141 cleaned records) were intentionally retained after profiling confirmed they represent multi-room group and offline agency blocks rather than ingestion errors.

| Issue Identified | Affected Records | Cleaning Action | Impact / Validation |
|---|---|---|---|
| Zero-guest bookings (`adults + children + babies == 0`) | 180 rows | Removed from cleaned dataset | Enforces `min(total_guests) >= 1` |
| Negative ADR (`adr = -6.38`) | 1 row | Removed from cleaned dataset | Enforces `min(adr) = 0.00` |
| Missing `children` values | 4 rows | Imputed with `0` and cast to integer | 0 missing values in `children` |
| Missing `country` ISO codes | 488 rows | Imputed with `"Unknown"` | Retains revenue records without guessing origin |
| `meal == "Undefined"` | 1,169 rows | Standardized to `"SC"` (Self Catering) | Aligns with PMS Self Catering convention |
| Structural nulls in `agent` / `company` | 16,340 / 112,593 rows | Preserved as nullable IDs | Distinguishes direct and non-corporate bookings |

1. Load raw transactions from `dataset/hotel_bookings.csv` (119,390 rows × 32 columns).
2. Impute missing `children` (0) and `country` (`"Unknown"`), and standardize `meal = "Undefined"` to `"SC"`.
3. Filter out 181 invalid rows (180 zero-guest rows and 1 negative-ADR row), leaving 119,209 validated records.
4. Retain all 40,141 multi-room identical profile rows and persist the cleaned table to `dataset/hotel_bookings_cleaned.csv`.

## Data Transformation & Preparation

Feature engineering in `scripts/02_clean_and_transform.py` expands the 32 cleaned columns into 57 analytical columns (`dataset/hotel_bookings_transformed.csv`) while maintaining exact financial reconciliation (`gross_potential_revenue - (realized_revenue + lost_revenue_canceled) = €0.0000`).

| Feature Group | Engineered Columns | Logic / Definition | Analytical Purpose |
|---|---|---|---|
| Temporal Features | `arrival_date`, `arrival_year_month`, `arrival_quarter`, `days_before_arrival_status` | ISO date assembly and `(arrival_date - reservation_status_date).days` | Monthly/seasonal trends and pre-arrival cancellation timing |
| Stay & Party Metrics | `total_nights`, `total_guests`, `has_children_or_babies`, `is_zero_nights` | Sum of weekend/week nights and total guest counts | Room-night volume and day-use sensitivity |
| Revenue Metrics | `estimated_booking_value`, `realized_revenue`, `lost_revenue_canceled` | `round(adr * total_nights, 2)` partitioned by `is_canceled` | Quantifies realized vs. leaked potential revenue |
| Operational & Sensitivity Flags | `is_room_mismatch`, `is_duplicate_profile`, `is_adr_extreme`, `is_domestic_prt` | Binary indicators and `PRT` / International / Unknown grouping | Sensitivity checks and post-booking artifact isolation |
| Risk & Price Buckets | `lead_time_bucket`, `stay_duration_bucket`, `adr_bucket` | Domain-aligned bins (`0-7` to `>365` days; `0` to `>200` ADR) | Non-linear cancellation escalation and price-tier analysis |

1. Construct chronological `arrival_date`, `arrival_year_month`, and `days_before_arrival_status` fields for time-series and cancellation-lead analysis.
2. Compute `estimated_booking_value`, `realized_revenue` (€25,986,976.03), and `lost_revenue_canceled` (€16,727,237.12), validating zero discrepancy against gross value (€42,714,213.15).
3. Add sensitivity flags (`is_duplicate_profile` for multi-room blocks; `is_adr_extreme` for 3 rows above €500, including the €5,400 canceled outlier) and ordered analytical buckets.

## Statistical Analysis

Because the large sample size ($n = 119,209$) yields extremely small p-values ($p < 0.0001$) across almost all comparisons, statistical evaluation in `scripts/03_run_analysis.py` emphasizes effect sizes—**Cramér's V** from Chi-Square contingency tables and **Spearman's $\rho$** alongside **Mann-Whitney U** tests for continuous variables—while explicitly separating statistical association from causal claims.

| Factor / Variable | Test Applied | Statistic / Effect Size | P-Value | Interpretation |
|---|---|---|---|---|
| `deposit_type` | Chi-Square & Cramér's V | $\chi^2 = 27,641.06$, $V = 0.4815$ | $< 0.0001$ | Strongest categorical association (`Non Refund` 99.36% vs `No Deposit` 28.40%) |
| `is_domestic_prt` | Chi-Square & Cramér's V | $\chi^2 = 13,561.73$, $V = 0.3373$ | $< 0.0001$ | Moderate-to-strong origin gap (`PRT` 56.73% vs International 23.68%) |
| `lead_time_bucket` | Chi-Square & Cramér's V | $\chi^2 = 12,089.25$, $V = 0.3185$ | $< 0.0001$ | Moderate-to-strong escalation across booking lead-time tiers |
| `market_segment` | Chi-Square & Cramér's V | $\chi^2 = 8,499.73$, $V = 0.2670$ | $< 0.0001$ | Moderate segment dispersion (`Groups` 61.11% vs `Direct` 15.37%) |
| `has_special_requests` | Chi-Square & Cramér's V | $\chi^2 = 8,366.50$, $V = 0.2649$ | $< 0.0001$ | Moderate commitment signal (`0` requests 47.77% vs `>=1` 22.05%–5.00%) |
| `lead_time` | Mann-Whitney U & Spearman | $\rho = +0.3165$ (Med 45 vs 113d) | $< 0.0001$ | Longer booking horizons strongly correlate with higher cancellation |
| `previous_cancellations` | Mann-Whitney U & Spearman | $\rho = +0.2703$ | $< 0.0001$ | Prior cancellation history correlates positively with repeat cancellation |
| `adr` | Mann-Whitney U & Spearman | $\rho = +0.0499$ | $< 0.0001$ | Statistically significant but negligible global effect size |

```python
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
```

## Data Dictionary

| Column | Type | Category | Description |
|---|---|---|---|
| `hotel` | String | Property | Hotel property type: `City Hotel` or `Resort Hotel` |
| `is_canceled` | Integer (0/1) | Target | `1` if reservation was canceled or no-show, `0` if checked out |
| `lead_time` | Integer | Temporal | Days elapsed between booking date and scheduled arrival date |
| `arrival_year_month` | String | Engineered | Chronological arrival month formatted as `YYYY-MM` |
| `total_nights` | Integer | Engineered | Sum of `stays_in_weekend_nights` and `stays_in_week_nights` |
| `total_guests` | Integer | Engineered | Total party size (`adults + children + babies`, validated $\ge 1$) |
| `market_segment` | String | Commercial | Booking segment (`Online TA`, `Offline TA/TO`, `Groups`, `Direct`, `Corporate`, etc.) |
| `deposit_type` | String | Policy | Deposit policy recorded in PMS (`No Deposit`, `Non Refund`, `Refundable`) |
| `country` | String | Geography | ISO 3166-1 alpha-3 guest origin code (`Unknown` if missing) |
| `adr` | Float | Financial | Average Daily Rate in Euro (€, assumed); validated $\ge 0$ |
| `estimated_booking_value` | Float | Engineered | Gross booking value calculated as `round(adr * total_nights, 2)` |
| `realized_revenue` | Float | Engineered | `estimated_booking_value` when `is_canceled == 0`, otherwise `0` |
| `lost_revenue_canceled` | Float | Engineered | `estimated_booking_value` when `is_canceled == 1`, otherwise `0` |
| `total_of_special_requests` | Integer | Commitment | Number of special guest requests recorded (0 to 5) |
| `is_room_mismatch` | Integer (0/1) | Engineered | `1` when `reserved_room_type != assigned_room_type` |
| `is_duplicate_profile` | Integer (0/1) | Engineered | `1` for records sharing identical values across all 32 cleaned columns |

## Dashboard

The interactive analytics dashboard provides executive stakeholders, revenue managers, and operations teams with full visibility into booking volume, cancellation risk drivers, revenue realization, and individual reservation records. Built with a Python FastAPI analytical backend (`dashboard/python/api/main.py`) and a dark-mode Next.js + TypeScript frontend (`dashboard/python/web/`), every chart, KPI card, and data table recomputes dynamically as users slice the 119,209 validated bookings.

![Interactive Analytics Dashboard](dashboard/exports/dashboard_full-page.png)

The full-page dashboard arranges a persistent left navigation sidebar—complete with risk-driver highlights—alongside six top KPI summary cards, a 26-month realized vs. lost revenue and cancellation-rate trend chart with property-comparison toggle, City vs. Resort property scorecards, market-segment and deposit-paradox breakdowns, domestic vs. international country comparisons, lead-time escalation and monthly ADR seasonality charts, special-request commitment bars, a searchable/paginated reservation explorer table, and evidence-backed insights and action plans.

**Key Performance Indicators (KPIs):**
- **Total Valid Bookings (`119,209`):** Validated PMS reservations (`75,010` Check-Out vs. `44,199` Canceled/No-Show).
- **Cancellation Rate (`37.08%`):** Combined share of `Canceled` (`42,993`) and `No-Show` (`1,206`) reservations, alongside a `3.15%` repeated-guest rate.
- **Realized Revenue (`€25.99M`):** Actualized revenue from checked-out stays, representing a `60.84%` Revenue Realization Rate out of `€42.71M` gross potential value.
- **Lost Potential Revenue (`€16.73M`):** Gross potential value across `154,151` canceled room-nights (`39.16%` of gross value).
- **Average Daily Rate (`€101.97`):** Mean nightly rate across all bookings (median `€94.95`; realized `€100.17` vs. canceled `€105.02`).
- **Average Lead Time (`104.1 days`):** Mean booking horizon prior to arrival (median `69.0` days; canceled `144.9` days vs. realized `80.1` days).

**Interactive Features & Slicers:**
- **Six Global Slicers:** Dynamic filtering by Hotel Property, Arrival Year (`2015`, `2016`, `2017`), Market Segment, Deposit Type, Customer Type, and Guest Origin (`Domestik (PRT)`, `Internasional`, `Tidak Diketahui`) with one-click `Reset Filter`.
- **Chart Mode Toggle:** Switches the 26-month time series between revenue realization/loss bars and comparative City Hotel vs. Resort Hotel cancellation rates.
- **Reservation Detail Explorer:** Server-side paginated, sortable, and searchable table (`12` rows per page by default; `8` in export view) with status filtering (`All`, `Realized`, `Canceled`) across 119,209 bookings.

**Deliverable & Access Links:**
- **Dashboard Backend API:** [main.py](dashboard/python/api/main.py)
- **Dashboard Frontend Component:** [DashboardClient.tsx](dashboard/python/web/src/components/DashboardClient.tsx)
- **Full-Page Dashboard Export:** [dashboard_full-page.png](dashboard/exports/dashboard_full-page.png)

## Data Visualizations

Analytical findings and executive storytelling are structured across 15 presentation slides (`Slide 01.webp` through `Slide 15.webp`) stored in `screenshots/`, progressing sequentially from business context and data quality verification to statistical drivers, dual leakage poles, and prioritized operational actions.

### Slide 01 — Cover Slide & Project Identity

![Slide 01 — Cover Slide & Project Identity](screenshots/Slide%2001.webp)

The opening slide establishes the executive presentation identity for **Hotel Booking Cancellation & Revenue Analysis**, framing the study around reservation cancellations, revenue realization, and hospitality ADR dynamics for the 2026 portfolio release. Its clean dark-navy layout with emerald and coral accents mirrors the visual hierarchy carried throughout the analytical deck.

### Slide 02 — Executive Summary

![Slide 02 — Executive Summary](screenshots/Slide%2002.webp)

This summary view pairs four headline KPI cards (**119,209** valid bookings, **37.08%** cancellation rate, **€25.99M** realized revenue, and **€16.73M** lost potential revenue) with a donut breakdown showing the 60.8% realization versus 39.2% leakage split out of €42.71M gross value. It highlights City Hotel's 65.07% share of total losses (€10.89M) and flags `Online TA` and `Non Refund` bookings as the primary intervention targets.

### Slide 03 — Business Context & Problem Statement

![Slide 03 — Business Context & Problem Statement](screenshots/Slide%2003.webp)

A four-stage causal flow diagram illustrates why hotel cancellations directly erode profitability: perishable room inventory combined with a 37.08% cancellation rate eliminates **154,151 room-nights** and depresses overall revenue realization. This operational framing underscores how unfulfilled bookings distort room-capacity allocation across both City Hotel and Resort Hotel properties.

### Slide 04 — Four Core Business Questions

![Slide 04 — Four Core Business Questions](screenshots/Slide%2004.webp)

Four structured inquiry cards define the analytical scope: measuring total revenue leakage and **1,206 no-show** cases, comparing City Hotel against Resort Hotel seasonal performance, mapping cancellation risk across segments, deposit policies, lead times, and countries, and separating genuine guest commitment signals from operational artifacts.

### Slide 05 — Dataset Overview & Scope

![Slide 05 — Dataset Overview & Scope](screenshots/Slide%2005.webp)

This overview presents the scope of `hotel_bookings.csv` (**119,390** raw rows, **32** columns, **26 months** from July 2015 to August 2017) alongside a horizontal stacked bar comparing property composition. It visually establishes City Hotel's two-thirds majority (**66.41%**) relative to Resort Hotel (**33.59%**) while noting that 2015 and 2017 cover partial calendar years.

### Slide 06 — Data Quality & Preparation

![Slide 06 — Data Quality & Preparation](screenshots/Slide%2006.webp)

Four reconciliation tiles trace the deterministic pipeline from **119,390** raw records, removing **181** invalid rows (180 zero-guest bookings and 1 negative-ADR row of -€6.38), to **119,209** validated records with **€0.00** financial reconciliation discrepancy. The annotation also documents zero/unknown imputations, `meal = "Undefined"` standardization to `SC`, and the retention of 40,141 multi-room profile rows.

### Slide 07 — Analytical Methodology & Approach

![Slide 07 — Analytical Methodology & Approach](screenshots/Slide%2007.webp)

Four methodology cards summarize the statistical toolkit—**Chi-Square**, **Cramér's V**, **Mann-Whitney U**, and **Spearman** rank correlation—anchored by an explicit caution that **Association $\neq$ Causality**. Because observational PMS logs lack randomized controls, effect-size magnitude and domain ordering are emphasized over raw p-values alone.

### Slide 08 — Overall Performance Overview

![Slide 08 — Overall Performance Overview](screenshots/Slide%2008.webp)

Combining four financial metric cards (**€42.71M** gross value, **€25.99M** realized, **€16.73M** lost, **€101.97** mean ADR) with a horizontal status distribution chart (`Check-Out` vs. `Canceled` vs. `No-Show`), this slide contrasts overall realization (60.84%) and cancellation (39.16% of revenue) across properties. It notes the **41.79%** City Hotel cancellation rate against **27.77%** at Resort Hotel and an average lead time of **104.1 days**.

### Slide 09 — Market Segments & Distribution Channels

![Slide 09 — Market Segments & Distribution Channels](screenshots/Slide%2009.webp)

A horizontal bar chart compares cancellation rates across major market segments, contrasting `Groups` (**61.11%**) and `Online TA` (**36.76%**) against `Offline TA/TO` (**34.33%**) and `Direct` (**15.37%**). Adjacent callouts highlight why `Online TA` accounts for **61.14%** of total lost revenue (**€10.23M**) due to its **47.32%** volume share, whereas `Direct` delivers low cancellations at a premium **€115.63** ADR.

### Slide 10 — Deposit Type Paradox & Lead Time Escalation

![Slide 10 — Deposit Type Paradox & Lead Time Escalation](screenshots/Slide%2010.webp)

This slide pairs a monotonic escalation curve showing cancellation rates surging from **9.60%** (`0–7 days`) to **44.74%** (`91–180 days`) and **67.65%** (`>365 days`, $\rho = 0.3165$) with KPI cards exposing the deposit paradox (**Cramér's V = 0.4815**). While `No Deposit` loses **€13.10M** at a 28.40% rate, `Non Refund` records an extreme **99.36%** cancellation rate (**€3.60M** lost), concentrated in `Groups` and `Offline TA/TO` blocks with a 183-day median lead time.

### Slide 11 — Geography, Seasonality & Commitment Signals

![Slide 11 — Geography, Seasonality & Commitment Signals](screenshots/Slide%2011.webp)

Comparing top guest-origin countries reveals a sharp domestic-versus-international gap: Portuguese domestic bookings (`PRT`) cancel at **56.73%** (**€8.59M** lost), more than double the **23.68%** international rate led by `GBR`, `FRA`, and `DEU`. Supporting metrics capture the July–August summer peak (**€140.26** August ADR and **€3.03M** lost), special requests reducing cancellations from **47.77%** (`0`) to **22.05%** (`>=1`, $\rho = -0.2587$), and room mismatch (**5.41%**) identified as a check-in operational artifact.

### Slide 12 — Dual Poles of Revenue Leakage

![Slide 12 — Dual Poles of Revenue Leakage](screenshots/Slide%2012.webp)

A two-column strategic synthesis separates revenue leakage into two distinct operational mechanisms: high-volume `No Deposit` bookings from `Online TA` and `PRT` during peak seasons versus phantom inventory blocking under `Non Refund` terms by `Groups` and `Offline TA/TO`. Separating these mechanisms prevents one-size-fits-all policy changes and spotlights direct-channel migration and pre-arrival commitment as key levers.

### Slide 13 — Business Recommendations & Action Plan

![Slide 13 — Business Recommendations & Action Plan](screenshots/Slide%2013.webp)

Four prioritized action cards translate analytical findings into concrete interventions: two **P1** initiatives (tiered 1-night deposits for `Online TA` and `PRT` bookings with `>90-day` lead time in April–October, plus automated H-45/H-60 release cutoffs for `Groups` `Non Refund` blocks) and two **P2** initiatives (value-added `Direct` channel migration for repeated guests and H-30/H-7 pre-arrival confirmation with calibrated City Hotel overbooking).

### Slide 14 — Conclusion & Next Steps

![Slide 14 — Conclusion & Next Steps](screenshots/Slide%2014.webp)

The closing summary reframes canceled room capacity as recoverable revenue opportunity through targeted cancellation control. It outlines immediate next steps: launching a Q1–Q2 tiered-deposit pilot on high-risk `Online TA` bookings (`>90 days`), enforcing group block cutoffs, and tracking weekly Revenue Realization Rate improvements.

### Slide 15 — Appendix: KPI Formulas, Effect Sizes & Limitations

![Slide 15 — Appendix: KPI Formulas, Effect Sizes & Limitations](screenshots/Slide%2015.webp)

The appendix pairs exact KPI formulas (`Booking Value = ADR × Total Nights`, `Cancel Rate = (Canceled + No-Show) / Total`) with a horizontal Cramér's V bar chart ranking deposit type (**0.4815**), domestic origin (**0.3373**), lead time (**0.3185**), and market segment (**0.2670**). It also documents critical interpretation boundaries, including partial 2015/2017 coverage, Euro currency assumption, missing actual penalty collection data, and non-causal observational limits.

## Key Findings & Insights

- **Severe Value Leakage Concentrated in City Hotel & Online TA:** Across 119,209 validated bookings (€42.71M gross value), €16.73M (39.16%) is lost across 154,151 canceled room-nights, with City Hotel driving 65.07% of lost revenue (€10.89M; 41.79% cancel rate) and `Online TA` driving 61.14% (€10.23M).
- **`Non Refund` Paradox in Group & Offline Agency Blocks:** `Non Refund` records exhibit a 99.36% cancellation rate (Cramér's V = 0.4815), concentrated 97.2% inside `Groups` (99.32% canceled) and `Offline TA/TO` (99.94% canceled) with a 183-day median lead time, indicating unconfirmed inventory blocks canceled en masse before arrival.
- **Monotonic Lead-Time Risk Escalation:** Cancellation probability climbs steadily from 9.60% (`0–7 days`) to 67.65% (`>365 days`, $\rho = +0.3165$), with the `91–365 day` window accounting for 57.09% (€9.55M) of all lost revenue.
- **Domestic vs. International Gap & Direct Channel Resilience:** Domestic Portugal (`PRT`) bookings cancel at 56.73% (€8.59M lost) versus 23.68% for international guests, while `Direct` bookings achieve a 15.37% cancellation rate alongside a strong €115.63 ADR.
- **Genuine Guest Commitment vs. Post-Booking Artifacts:** Having $\ge 1$ special request cuts cancellation rates from 47.77% (`0` requests) to 22.05% (`1` request) and 5.00% (`5` requests, $\rho = -0.2587$), whereas the 5.41% cancellation rate on `is_room_mismatch = 1` reflects check-in room reassignments rather than a causal deterrent.

| Finding | Evidence / Metric | Interpretation |
|---|---|---|
| Overall Revenue Realization | €25.99M realized (60.84%) vs. €16.73M lost (39.16%) | Nearly two-fifths of gross booked value fails to materialize across 44,199 canceled/no-show stays |
| `Online TA` Volume Leakage | 56,408 bookings (47.32%), 36.76% cancel, €10.23M lost (61.14%) | `No Deposit` dominance (99.87%) enables risk-free speculative multi-hotel booking |
| `Non Refund` Block Anomaly | 14,587 bookings, 99.36% cancel, €3.60M lost, Cramér's V = 0.4815 | Reflects uncollected group/agency contract blocks released in PMS rather than paid non-refundable guests |
| Lead-Time Exposure | `91–180d` (44.74%, €5.13M lost) + `181–365d` (55.46%, €4.42M lost) | Bookings made 3–12 months ahead carry high schedule uncertainty and price-shopping churn |
| Domestic Origin Risk | `PRT` 56.73% cancel (€8.59M lost) vs. International 23.68% | Lower switching/travel friction for domestic guests amplifies last-minute cancellations |
| Guest Commitment & Artifact | `0` requests 47.77% vs. `>=1` 22.05%; `room_mismatch` 5.41% | Special requests signal pre-arrival intent; room mismatch occurs at check-in (reverse temporal order) |

## Reporting & Business Recommendations

Transforming cancellation insights into recovered revenue requires pairing targeted friction for high-leakage segments with value-added incentives for committed channels, validated via controlled quarterly pilots due to observational data limits and partial-year 2015/2017 coverage.

1. **[HIGH] Implement Tiered Peak-Season Deposit Policies for Long-Lead OTA & Domestic Bookings:** Require a 1-night deposit or card pre-authorization on `Online TA` and `PRT` bookings with `lead_time > 90 days` and zero special requests during peak months (April–October), while preserving a slightly higher-priced flexible rate fence to protect conversion.
2. **[HIGH] Enforce Automated H-45 / H-60 Release Cutoffs for `Groups` & `Offline TA/TO` Blocks:** Configure PMS automatic release cutoffs 45–60 days before arrival on `Non Refund` group and offline agency allocations, requiring verified payment or tiered attrition guarantees before locking room inventory.
3. **[MEDIUM] Drive Direct Channel Migration & Repeated-Guest Retention:** Offer non-rate-parity-violating perks (complimentary parking, breakfast, or late check-out) to repeated guests (`3.15%` share) and multi-night OTA travelers to shift volume from `Online TA` (36.76% cancel) toward `Direct` (15.37% cancel, €115.63 ADR).
4. **[MEDIUM] Deploy H-30 / H-7 Pre-Arrival Confirmation & Calibrated City Hotel Overbooking:** Trigger automated pre-arrival messaging at 30 and 7 days prior to check-in to capture special requests and early cancellations, while calibrating City Hotel overbooking buffers conservatively against observed H-7 cancellation rates (6,322 cancellations occur within 7 days).

## Analysis Presentation

The executive presentation summarizes the full analytical lifecycle—from business urgency and data reconciliation to statistical drivers, dual leakage poles, and prioritized recommendations—into 15 visually structured slides exported in both PowerPoint and PDF formats for stakeholder distribution.

- **Presentation Scope:** Executive KPI overview, perishable inventory framing, data cleaning audit, non-parametric methodology, segment/deposit/lead-time/geography deep dives, strategic action plan, and statistical appendix.
- **PowerPoint Deliverable:** [Hotel Booking Cancellation & Revenue Analysis.pptx](presentation/Hotel%20Booking%20Cancellation%20&%20Revenue%20Analysis.pptx)
- **PDF Deliverable:** [Hotel Booking Cancellation & Revenue Analysis.pdf](presentation/Hotel%20Booking%20Cancellation%20&%20Revenue%20Analysis.pdf)

## Reproducibility & Execution

All data profiling, cleaning, feature transformation, statistical testing, and interactive dashboard services can be reproduced locally from the raw dataset using Python and Node.js.

1. **Install Python Dependencies:** Create a virtual environment and install the required analytical and API packages from `scripts/requirements.txt`.
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows PowerShell: .venv\Scripts\Activate.ps1
   pip install -r scripts/requirements.txt
   ```
2. **Run Data Profiling, Cleaning, Transformation & Analysis Scripts:** Execute the three sequential Python scripts from the repository root (`scripts/` outputs JSON summaries to `scripts/` when `OUT_JSON`/`OUT_PATH` directory exists—verify output paths or run inside the project root).
   ```bash
   python scripts/01_profile_dataset.py
   python scripts/02_clean_and_transform.py
   python scripts/03_run_analysis.py
   ```
3. **Start the FastAPI Analytics Backend:** Launch the local API server on port `8000` serving `dataset/hotel_bookings_transformed.csv`.
   ```bash
   uvicorn dashboard.python.api.main:app --host 127.0.0.1 --port 8000 --reload
   ```
4. **Launch the Next.js Interactive Dashboard:** Install frontend dependencies and start the web interface on port `3000`.
   ```bash
   cd dashboard/python/web
   npm install
   npm run dev
   ```

## Contributing

Contributions, documentation improvements, and analytical extensions are welcome through standard pull-request workflows:

1. Fork the repository.
2. Create a feature branch for your proposed change.
3. Make and document your modifications clearly.
4. Validate script reproducibility and check dashboard/report consistency.
5. Commit and push your branch to your fork.
6. Open a pull request with a concise summary of the changes.

## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.

## Author & Contact

**Yohanes Dimas Pratama**

- GitHub: [github.com/weztcy](https://github.com/weztcy)
- Portfolio: [yohanesdimas.com](https://yohanesdimas.com)
- LinkedIn: [linkedin.com/in/yohanes-dimas](https://www.linkedin.com/in/yohanes-dimas)
