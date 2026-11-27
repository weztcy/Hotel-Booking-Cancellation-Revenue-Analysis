# Portfolio Project Data — Hotel Booking Cancellation & Revenue Analysis

- **Category:** `data-analysis` (`Data Analytics`)
- **Accent Color:** `emerald`
- **Target Assets Folder:** `public/images/projects/hotel_booking_cancellation_revenue/`
- **Required Local Images:** `banner.webp`, `slide01.webp` .. `slide15.webp`

## TypeScript Data (`ProjectCaseStudy`)

```typescript
{
  "id": "hotel-booking-cancellation-revenue-analysis",
  "code": "PRO-107 // DA-29",
  "title": "Hotel Booking Cancellation & Revenue Analysis",
  "category": "data-analysis",
  "categoryLabel": "Data Analytics",
  "year": "2026",
  "status": "Completed",
  "accentColor": "emerald",
  "repoUrl": "https://github.com/weztcy/Hotel-Booking-Cancellation-Revenue-Analysis",
  "license": "MIT License",
  "banner": "/images/projects/hotel_booking_cancellation_revenue/banner.webp",
  "summary": "Quantified €16.73M booking cancellation leakage across 119,209 PMS records via Python statistical analysis and a FastAPI + Next.js BI dashboard.",
  "projectDescription": "End-to-end analysis of 119,390 City and Resort Hotel PMS records uncovering €16.73M in lost potential revenue across 44,199 cancellations. Combines Python cleaning, non-parametric testing, a live FastAPI + Next.js dashboard, and a 15-slide executive deck.",
  "architectureSummary": "CSV PMS Data -> Python Cleaning & 57-Col Feature Engineering -> SciPy Statistical Audit -> FastAPI + Next.js BI Dashboard & 15-Slide Deck",
  "techStack": [
    "Python",
    "Pandas",
    "NumPy",
    "SciPy",
    "FastAPI",
    "Uvicorn",
    "Pydantic",
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Playwright",
    "Canva"
  ],
  "telemetryMatrix": {
    "projectType": "Code-Based Data Analytics & BI Dashboard",
    "targetPlatform": "Web BI Dashboard & Executive Presentation",
    "primaryDomain": "Hospitality Revenue & Cancellation Risk",
    "architecturePipeline": "Python ETL -> SciPy -> FastAPI -> Next.js",
    "testingAndAudit": "Verified",
    "projectStatus": "Completed",
    "projectYear": "2026"
  },
  "dataAnalyticsProjectInfo": {
    "projectType": "Statistical Risk Audit & Interactive BI Dashboard",
    "developmentStatus": "Completed",
    "analysisYear": "2026",
    "dataDomain": "Hospitality Operations & Revenue Management",
    "projectCategory": "Data Analytics"
  },
  "dataAnalyticsBusinessContext": "Perishable hotel rooms lose revenue permanently when bookings cancel or no-show. Across 119,390 City and Resort Hotel PMS records, high cancellation volatility across OTAs, offline agencies, and group blocks threatens pricing accuracy, room allocation, and realization, requiring targeted evidence-backed controls.",
  "dataAnalyticsAnalyticalObjectives": [
    {
      "title": "Quantify Revenue Leakage & Room-Night Loss",
      "description": "Measure realized versus lost potential revenue and no-show incidence across all validated City Hotel and Resort Hotel bookings.",
      "targetMetric": "Revenue Realization Rate & Lost Potential Revenue (€)"
    },
    {
      "title": "Compare Property Profiles & Monthly Seasonality",
      "description": "Contrast cancellation rates, Average Daily Rate (ADR), and stay lengths between City and Resort properties across 26 arrival months.",
      "targetMetric": "Property Cancel Rate (%) & Monthly ADR (€)"
    },
    {
      "title": "Isolate Segment, Deposit & Lead-Time Drivers",
      "description": "Identify which market segments, deposit policies, lead-time buckets, and guest origins drive the highest share of lost revenue.",
      "targetMetric": "Cramér's V & Spearman Rank Correlation"
    },
    {
      "title": "Separate Commitment Signals from Operational Artifacts",
      "description": "Evaluate whether special requests, repeat stays, and room-type mismatches reflect genuine guest intent or check-in workflow artifacts.",
      "targetMetric": "Segment Cancellation Differential (%)"
    }
  ],
  "dataAnalyticsDatasetOverview": {
    "dataSource": "PMS Hotel Booking Demand Archive (dataset/hotel_bookings.csv)",
    "dataPeriod": "July 1, 2015 – August 31, 2017 (26 arrival months; partial 2015 & 2017)",
    "recordsCount": "119,390 Raw / 119,209 Validated Records",
    "variablesCount": "32 Raw / 57 Engineered Columns",
    "description": "Room-reservation line-item records covering City Hotel (66.41%) and Resort Hotel (33.59%) bookings, including lead time, stay nights, guest counts, market segments, deposit types, ISO country origins, ADR (€ assumed), special requests, and final reservation status."
  },
  "dataAnalyticsDataPreparation": [
    {
      "step": "01",
      "title": "Domain Validation & Invalid Row Filtering",
      "description": "Removed 180 zero-guest bookings and 1 negative-ADR entry (-€6.38), yielding 119,209 valid records while retaining 645 valid zero-night day-use stays.",
      "badge": "Domain Cleaning"
    },
    {
      "step": "02",
      "title": "Missing Value & Category Standardization",
      "description": "Imputed 4 missing children counts to 0 and 488 missing countries to Unknown, standardized 1,169 Undefined meal values to SC, and preserved structural agent/company nulls.",
      "badge": "Missing Imputation"
    },
    {
      "step": "03",
      "title": "Multi-Room Profile & Outlier Preservation",
      "description": "Retained 40,141 identical-profile rows (31,980 extra rows) representing multi-room group/agency blocks and flagged 3 ADR entries > €500 via is_adr_extreme instead of deleting.",
      "badge": "Sensitivity Flagging"
    },
    {
      "step": "04",
      "title": "Financial & Behavioral Feature Engineering",
      "description": "Engineered 25 columns including estimated_booking_value, realized_revenue, lost_revenue_canceled, lead_time_bucket, and is_domestic_prt with €0.00 reconciliation discrepancy.",
      "badge": "Feature Engineering"
    }
  ],
  "analyticalMethodology": {
    "summary": "A 10-stage Python pipeline combining deterministic financial reconciliation, univariate and multivariate EDA, non-parametric Chi-Square tests with Cramér's V effect sizes, Mann-Whitney U tests, and Spearman correlation, strictly distinguishing statistical association from causal claims.",
    "methods": [
      {
        "name": "Chi-Square & Cramér's V Effect Size",
        "description": "Quantified categorical association strength between cancellation status and deposit policy (V=0.4815), domestic origin (V=0.3373), lead-time bucket (V=0.3185), and market segment (V=0.2670).",
        "badge": "Categorical Association"
      },
      {
        "name": "Mann-Whitney U & Spearman Rank Correlation",
        "description": "Evaluated non-normal continuous drivers against cancellation status, confirming positive correlation for lead time (ρ=+0.3165) and negative correlation for special requests (ρ=-0.2587).",
        "badge": "Non-Parametric Testing"
      },
      {
        "name": "Revenue Leakage Decomposition & Sensitivity Audit",
        "description": "Partitioned €42.71M gross booking value into realized versus canceled revenue across segments and tested sensitivity to extreme ADR rows and multi-room duplicate profiles.",
        "badge": "Revenue Decomposition"
      }
    ]
  },
  "analysisWorkflow": {
    "summary": "End-to-end 10-stage analytical workflow progressing from business framing and raw PMS profiling to Python ETL, non-parametric inference, full-stack BI dashboarding, and executive reporting.",
    "steps": [
      {
        "stepNumber": "01",
        "phase": "Business Framing",
        "title": "Business Understanding & KPI Definition",
        "description": "Defined perishable-inventory risks, core business questions, Euro currency assumptions, and 9 analytical KPIs."
      },
      {
        "stepNumber": "02",
        "phase": "Data Inventory",
        "title": "Data Understanding & Granularity Audit",
        "description": "Cataloged 32 raw PMS fields, 26-month arrival coverage, and 100% status consistency across 119,390 rows."
      },
      {
        "stepNumber": "03",
        "phase": "Quality Profiling",
        "title": "Data Profiling & Anomaly Quantification",
        "description": "Detected 181 invalid records, €5,400 ADR outlier, and 31,994 multi-room identical rows via Python profiling."
      },
      {
        "stepNumber": "04",
        "phase": "Data Cleaning",
        "title": "Minimal-Intervention Cleaning Pipeline",
        "description": "Removed 181 invalid records, imputed children/country nulls, standardized Undefined meals, and preserved raw CSV."
      },
      {
        "stepNumber": "05",
        "phase": "Feature Engineering",
        "title": "Transformation & Revenue Reconciliation",
        "description": "Added 25 analytical features reaching 57 columns and reconciled €42.71M gross value with €0.00 discrepancy."
      },
      {
        "stepNumber": "06",
        "phase": "Exploration",
        "title": "Exploratory Data & Seasonality Analysis",
        "description": "Examined property gaps, segment-deposit interactions, summer ADR peaks (€140.26 in August), and correlation patterns."
      },
      {
        "stepNumber": "07",
        "phase": "Statistical Inference",
        "title": "Hypothesis Testing & Sensitivity Checks",
        "description": "Computed Cramér's V, Mann-Whitney U, Spearman ρ, and duplicate-profile sensitivity across all drivers."
      },
      {
        "stepNumber": "08",
        "phase": "BI Engineering",
        "title": "FastAPI & Next.js Interactive Dashboard",
        "description": "Built a 6-slicer dark-mode BI application with custom SVG charts, sortable booking explorer, and high-DPI exports."
      },
      {
        "stepNumber": "09",
        "phase": "Synthesis",
        "title": "Evidence-Backed Insights & Action Plan",
        "description": "Synthesized dual leakage mechanisms (No Deposit OTA volume vs. Non Refund blocks) into prioritized actions."
      },
      {
        "stepNumber": "10",
        "phase": "Executive Delivery",
        "title": "15-Slide Presentation & Final Documentation",
        "description": "Authored 10 stage reports and exported the verified 15-slide Canva executive presentation to PPTX and PDF."
      }
    ]
  },
  "dataAnalyticsPresentationSlides": [
    {
      "slideNumber": 1,
      "title": "Cover Slide — Hotel Booking Cancellation & Revenue Analysis",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide01.webp"
    },
    {
      "slideNumber": 2,
      "title": "Executive Summary & Revenue Leakage Split",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide02.webp"
    },
    {
      "slideNumber": 3,
      "title": "Business Context & Perishable Inventory Impact",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide03.webp"
    },
    {
      "slideNumber": 4,
      "title": "Four Core Business Questions",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide04.webp"
    },
    {
      "slideNumber": 5,
      "title": "Dataset Overview, Property Mix & Coverage Scope",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide05.webp"
    },
    {
      "slideNumber": 6,
      "title": "Data Quality Audit & Zero-Discrepancy Reconciliation",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide06.webp"
    },
    {
      "slideNumber": 7,
      "title": "Statistical Methodology & Causality Boundaries",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide07.webp"
    },
    {
      "slideNumber": 8,
      "title": "Overall Performance KPIs & Reservation Status Split",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide08.webp"
    },
    {
      "slideNumber": 9,
      "title": "Market Segment & Distribution Channel Risk Profile",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide09.webp"
    },
    {
      "slideNumber": 10,
      "title": "Deposit Policy Paradox & Lead-Time Risk Curve",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide10.webp"
    },
    {
      "slideNumber": 11,
      "title": "Guest Geography, Summer Seasonality & Special Requests",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide11.webp"
    },
    {
      "slideNumber": 12,
      "title": "Dual Poles of Revenue Leakage Synthesis",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide12.webp"
    },
    {
      "slideNumber": 13,
      "title": "Prioritized Business Recommendations & Action Plan",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide13.webp"
    },
    {
      "slideNumber": 14,
      "title": "Conclusion & Quarterly Pilot Next Steps",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide14.webp"
    },
    {
      "slideNumber": 15,
      "title": "Appendix — KPI Formulas, Cramér's V & Limitations",
      "imageUrl": "/images/projects/hotel_booking_cancellation_revenue/slide15.webp"
    }
  ],
  "dataAnalyticsKeyFindings": [
    {
      "metricValue": "€16.73M",
      "metricLabel": "Lost Potential Revenue",
      "title": "39.16% of Gross Potential Revenue Lost to Cancellations",
      "description": "Across 119,209 validated bookings (€42.71M gross value), 44,199 cancellations and 1,206 no-shows erased 154,151 room-nights, leaving €25.99M realized (60.84%).",
      "impactTag": "Revenue Leakage"
    },
    {
      "metricValue": "61.14%",
      "metricLabel": "Online TA Loss Share",
      "title": "Online TA Drives Majority of Financial Leakage",
      "description": "Accounting for 47.32% of booking volume at €117.32 ADR and 99.87% No Deposit terms, Online TA generated €10.23M in canceled potential revenue.",
      "impactTag": "Channel Exposure"
    },
    {
      "metricValue": "99.36%",
      "metricLabel": "Non Refund Cancel Rate",
      "title": "Non Refund Blocks Signal Phantom Inventory Holding",
      "description": "Deposit policy is the strongest categorical driver (Cramér's V = 0.4815); 97.2% of Non Refund entries sit in Groups and Offline TA/TO blocks with a 183-day median lead time.",
      "impactTag": "Policy Anomaly"
    },
    {
      "metricValue": "67.65%",
      "metricLabel": ">365-Day Cancel Rate",
      "title": "Monotonic Risk Escalation Over Extended Lead Times",
      "description": "Cancellation rates rise from 9.60% (0–7 days) to 44.74% (91–180 days) and 67.65% (>365 days, ρ = +0.3165), with 91–365 day bookings losing €9.55M (57.09%).",
      "impactTag": "Lead-Time Risk"
    },
    {
      "metricValue": "56.73%",
      "metricLabel": "Domestic PRT Cancel Rate",
      "title": "Sharp Domestic vs. International Cancellation Gap",
      "description": "Domestic Portugal bookings lost €8.59M (51.33% of total losses) compared to a 23.68% cancellation rate for international guests, while Direct stays canceled at just 15.37%.",
      "impactTag": "Geographic Gap"
    },
    {
      "metricValue": "22.05%",
      "metricLabel": "1-Request Cancel Rate",
      "title": "Special Requests Signal True Commitment vs. Check-In Artifacts",
      "description": "Bookings with 1 special request canceled at 22.05% versus 47.77% for 0 requests (ρ = -0.2587), whereas 5.41% cancellation on room mismatches is a check-in timing artifact.",
      "impactTag": "Guest Commitment"
    }
  ],
  "recommendationsAndConclusion": {
    "recommendations": [
      {
        "title": "Tiered Peak-Season Deposit for Long-Lead OTA & PRT Bookings",
        "action": "Require a 1-night deposit or card pre-authorization on Online TA and domestic PRT bookings with lead_time > 90 days and zero special requests during April–October, paired with a flexible rate fence.",
        "priority": "HIGH"
      },
      {
        "title": "Automated H-45 / H-60 Release Cutoffs for Group Blocks",
        "action": "Enforce automatic PMS release cutoffs 45–60 days before arrival on Non Refund Groups and Offline TA/TO allocations, requiring verified payment or tiered attrition clauses before locking rooms.",
        "priority": "HIGH"
      },
      {
        "title": "Value-Added Direct Channel Migration & Repeat Retention",
        "action": "Offer complimentary parking, breakfast, or late check-out perks to repeated guests (3.15% share) and multi-night OTA bookers to shift demand toward Direct (15.37% cancel rate, €115.63 ADR).",
        "priority": "MEDIUM"
      },
      {
        "title": "Pre-Arrival H-30 / H-7 Confirmation & Calibrated Overbooking",
        "action": "Automate H-30 and H-7 guest outreach to capture special requests and early cancellations while calibrating City Hotel overbooking buffers against the 6,322 cancellations occurring within 7 days.",
        "priority": "STRATEGIC"
      }
    ],
    "conclusion": "Targeted cancellation control can reclaim substantial perishable room capacity across City and Resort Hotels. Separating high-volume No Deposit OTA exposure from uncollected Non Refund group blocks enables quarterly pilot interventions that protect conversion while lifting Revenue Realization Rate."
  },
  "dataAnalyticsSupportingFiles": [
    {
      "name": "01_profile_dataset.py",
      "format": "PY"
    },
    {
      "name": "02_clean_and_transform.py",
      "format": "PY"
    },
    {
      "name": "03_run_analysis.py",
      "format": "PY"
    },
    {
      "name": "analysis_results.json",
      "format": "JSON"
    },
    {
      "name": "main.py (FastAPI Analytics Service)",
      "format": "PY"
    },
    {
      "name": "Hotel Booking Cancellation & Revenue Analysis.pptx",
      "format": "PPTX"
    },
    {
      "name": "Hotel Booking Cancellation & Revenue Analysis.pdf",
      "format": "PDF"
    },
    {
      "name": "dashboard_full-page.png",
      "format": "PNG"
    }
  ]
}
```
