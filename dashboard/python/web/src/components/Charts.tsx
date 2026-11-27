"use client";

import React, { useState } from "react";
import { GroupRow, MonthlyPoint } from "@/types/dashboard";
import {
  formatCompactEuro,
  formatEuro,
  formatNumber,
  formatPercent,
  formatYearMonthShort,
} from "@/lib/format";

export function MonthlyRevenueCancelChart({ data }: { data: MonthlyPoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [mode, setMode] = useState<"revenue" | "cancel_compare">("revenue");

  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-400">
        Tidak ada data bulanan untuk kombinasi filter saat ini.
      </div>
    );
  }

  const W = 760;
  const H = 270;
  const padL = 56;
  const padR = 46;
  const padT = 20;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxGross = Math.max(...data.map((d) => d.realized_revenue + d.lost_revenue), 1);
  const step = plotW / data.length;
  const barW = Math.max(8, Math.min(20, step * 0.62));

  const yRev = (v: number) => padT + plotH - (v / (maxGross * 1.1)) * plotH;
  const yPct = (p: number) => padT + plotH - (Math.min(100, Math.max(0, p)) / 80) * plotH;
  const xCenter = (i: number) => padL + step * i + step / 2;

  const cancelLinePoints = data
    .map((d, i) => `${xCenter(i)},${yPct(d.cancel_rate)}`)
    .join(" ");

  const cityPoints = data
    .map((d, i) => (d.city_cancel_rate !== null ? `${xCenter(i)},${yPct(d.city_cancel_rate)}` : null))
    .filter(Boolean)
    .join(" ");

  const resortPoints = data
    .map((d, i) => (d.resort_cancel_rate !== null ? `${xCenter(i)},${yPct(d.resort_cancel_rate)}` : null))
    .filter(Boolean)
    .join(" ");

  const active = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-xs text-slate-300">
          {mode === "revenue" ? (
            <>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                Pendapatan Terealisasi
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-500/80" />
                Potensi Hilang (Batal)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-amber-400" />
                Tingkat Pembatalan (%)
              </span>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-sky-400" />
                City Hotel (%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-emerald-400" />
                Resort Hotel (%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t border-dashed border-amber-400" />
                Rata-rata Gabungan (%)
              </span>
            </>
          )}
        </div>
        <div className="inline-flex rounded-lg border border-slate-700/70 bg-[#090f1d] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode("revenue")}
            className={`rounded-md px-2.5 py-1 transition ${
              mode === "revenue"
                ? "bg-slate-800 text-slate-100 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Pendapatan &amp; Batal
          </button>
          <button
            type="button"
            onClick={() => setMode("cancel_compare")}
            className={`rounded-md px-2.5 py-1 transition ${
              mode === "cancel_compare"
                ? "bg-slate-800 text-slate-100 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            City vs Resort (%)
          </button>
        </div>
      </div>

      <div className="relative w-full">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
            const y = padT + plotH * (1 - t);
            const revLabel = formatCompactEuro(maxGross * 1.1 * t).replace("€", "");
            const pctLabel = `${Math.round(80 * t)}%`;
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  x2={W - padR}
                  y1={y}
                  y2={y}
                  stroke="rgba(148,163,184,0.12)"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px]"
                >
                  {mode === "revenue" ? `€${revLabel}` : pctLabel}
                </text>
                {mode === "revenue" && (
                  <text
                    x={W - padR + 8}
                    y={y + 4}
                    textAnchor="start"
                    className="fill-amber-400/80 text-[10px]"
                  >
                    {pctLabel}
                  </text>
                )}
              </g>
            );
          })}

          {mode === "revenue" ? (
            <>
              {data.map((d, i) => {
                const cx = xCenter(i);
                const yRealTop = yRev(d.realized_revenue);
                const hReal = padT + plotH - yRealTop;
                const yLostTop = yRev(d.realized_revenue + d.lost_revenue);
                const hLost = yRealTop - yLostTop;
                return (
                  <g key={d.arrival_year_month}>
                    <rect
                      x={cx - barW / 2}
                      y={yRealTop}
                      width={barW}
                      height={Math.max(0, hReal)}
                      rx={2}
                      fill={hoverIdx === i ? "#34d399" : "#10b981"}
                      opacity={hoverIdx === null || hoverIdx === i ? 0.92 : 0.45}
                    />
                    <rect
                      x={cx - barW / 2}
                      y={yLostTop}
                      width={barW}
                      height={Math.max(0, hLost)}
                      rx={2}
                      fill={hoverIdx === i ? "#fb7185" : "#f43f5e"}
                      opacity={hoverIdx === null || hoverIdx === i ? 0.78 : 0.35}
                    />
                  </g>
                );
              })}
              <polyline
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2.2"
                points={cancelLinePoints}
              />
              {data.map((d, i) => (
                <circle
                  key={`dot-${d.arrival_year_month}`}
                  cx={xCenter(i)}
                  cy={yPct(d.cancel_rate)}
                  r={hoverIdx === i ? 4.5 : 2.5}
                  fill="#fbbf24"
                />
              ))}
            </>
          ) : (
            <>
              <polyline
                fill="none"
                stroke="#fbbf24"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity={0.75}
                points={cancelLinePoints}
              />
              {cityPoints && (
                <polyline
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  points={cityPoints}
                />
              )}
              {resortPoints && (
                <polyline
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  points={resortPoints}
                />
              )}
              {data.map((d, i) => (
                <g key={`cmp-${d.arrival_year_month}`}>
                  {d.city_cancel_rate !== null && (
                    <circle
                      cx={xCenter(i)}
                      cy={yPct(d.city_cancel_rate)}
                      r={hoverIdx === i ? 4.5 : 2.5}
                      fill="#38bdf8"
                    />
                  )}
                  {d.resort_cancel_rate !== null && (
                    <circle
                      cx={xCenter(i)}
                      cy={yPct(d.resort_cancel_rate)}
                      r={hoverIdx === i ? 4.5 : 2.5}
                      fill="#10b981"
                    />
                  )}
                </g>
              ))}
            </>
          )}

          {/* X Axis labels (every 3 months, skipping penultimate to avoid crowding last label) */}
          {data.map((d, i) => {
            const showLabel =
              data.length <= 14 ||
              (i % 3 === 0 && i < data.length - 2) ||
              i === data.length - 1;
            return (
              <g key={`x-${d.arrival_year_month}`}>
                {showLabel && (
                  <text
                    x={xCenter(i)}
                    y={H - 12}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px]"
                  >
                    {formatYearMonthShort(d.arrival_year_month)}
                  </text>
                )}
                <rect
                  x={padL + step * i}
                  y={padT}
                  width={step}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                />
              </g>
            );
          })}
        </svg>

        {active && (
          <div className="pointer-events-none mt-1 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700/80 bg-[#0b1222]/95 px-3 py-2 text-xs text-slate-200">
            <span className="font-semibold text-sky-300">
              {formatYearMonthShort(active.arrival_year_month)} ({active.arrival_year_month})
            </span>
            <span>Reservasi: {formatNumber(active.bookings)}</span>
            <span className="text-amber-300">Batal: {formatPercent(active.cancel_rate)}</span>
            <span className="text-emerald-400">
              Terealisasi: {formatCompactEuro(active.realized_revenue)}
            </span>
            <span className="text-rose-400">
              Hilang: {formatCompactEuro(active.lost_revenue)}
            </span>
            <span>ADR: {formatEuro(active.avg_adr, 2)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function LeadTimeRiskChart({ data }: { data: GroupRow[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  if (!data.length) return null;

  const W = 560;
  const H = 250;
  const padL = 48;
  const padR = 42;
  const padT = 22;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxBookings = Math.max(...data.map((d) => d.bookings), 1);
  const step = plotW / data.length;
  const barW = Math.min(44, step * 0.56);

  const yVol = (v: number) => padT + plotH - (v / (maxBookings * 1.15)) * plotH;
  const yPct = (p: number) => padT + plotH - (Math.min(100, p) / 80) * plotH;
  const xCenter = (i: number) => padL + step * i + step / 2;
  const linePts = data.map((d, i) => `${xCenter(i)},${yPct(d.cancel_rate)}`).join(" ");

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-4 text-xs text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-sky-500/80" />
          Volume Reservasi
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-rose-400" />
          Tingkat Pembatalan (%)
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
          const y = padT + plotH * (1 - t);
          return (
            <g key={idx}>
              <line
                x1={padL}
                x2={W - padR}
                y1={y}
                y2={y}
                stroke="rgba(148,163,184,0.12)"
                strokeDasharray="3 3"
              />
              <text x={padL - 6} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px]">
                {formatNumber(Math.round((maxBookings * 1.15 * t) / 1000))} rb
              </text>
              <text x={W - padR + 6} y={y + 4} textAnchor="start" className="fill-rose-400/90 text-[10px]">
                {Math.round(80 * t)}%
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const cx = xCenter(i);
          const yTop = yVol(d.bookings);
          return (
            <g
              key={String(d.label)}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            >
              <rect
                x={cx - barW / 2}
                y={yTop}
                width={barW}
                height={Math.max(0, padT + plotH - yTop)}
                rx={4}
                fill={hoverIdx === i ? "#38bdf8" : "#0284c7"}
                opacity={0.78}
              />
              <text
                x={cx}
                y={H - 14}
                textAnchor="middle"
                className="fill-slate-300 text-[10px]"
              >
                {String(d.label).replace(" hari", "h")}
              </text>
            </g>
          );
        })}

        <polyline fill="none" stroke="#fb7185" strokeWidth="2.5" points={linePts} />
        {data.map((d, i) => {
          const cx = xCenter(i);
          const cy = yPct(d.cancel_rate);
          return (
            <g key={`pt-${String(d.label)}`}>
              <circle cx={cx} cy={cy} r={4} fill="#fb7185" stroke="#0e1525" strokeWidth="1.5" />
              <text
                x={cx}
                y={cy - 9}
                textAnchor="middle"
                className="fill-rose-300 text-[10px] font-semibold"
              >
                {formatNumber(d.cancel_rate, 1)}%
              </text>
            </g>
          );
        })}
      </svg>
      {hoverIdx !== null && data[hoverIdx] && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700/70 bg-[#0b1222] px-3 py-1.5 text-xs text-slate-200">
          <span className="font-semibold text-sky-300">{String(data[hoverIdx].label)}</span>
          <span>Reservasi: {formatNumber(data[hoverIdx].bookings)}</span>
          <span className="text-rose-400">Batal: {formatPercent(data[hoverIdx].cancel_rate)}</span>
          <span>Hilang: {formatCompactEuro(data[hoverIdx].lost_revenue)}</span>
        </div>
      )}
    </div>
  );
}

export function HorizontalComparisonBars({
  data,
  valueKey = "cancel_rate",
  maxVal = 100,
  accent = "rose",
}: {
  data: GroupRow[];
  valueKey?: "cancel_rate" | "lost_revenue" | "bookings";
  maxVal?: number;
  accent?: "rose" | "sky" | "amber" | "emerald";
}) {
  if (!data.length) return null;

  const computedMax =
    valueKey === "cancel_rate"
      ? maxVal
      : Math.max(...data.map((d) => Number(d[valueKey] || 0)), 1);

  const barColors = {
    rose: "bg-gradient-to-r from-rose-600 to-rose-400",
    sky: "bg-gradient-to-r from-sky-600 to-cyan-400",
    amber: "bg-gradient-to-r from-amber-600 to-amber-400",
    emerald: "bg-gradient-to-r from-emerald-600 to-emerald-400",
  }[accent];

  return (
    <div className="flex flex-col gap-3">
      {data.map((row) => {
        const val = Number(row[valueKey] || 0);
        const pct = Math.min(100, (val / computedMax) * 100);
        const riskBadge =
          row.cancel_rate >= 50
            ? "text-rose-300 bg-rose-500/15 border-rose-500/30"
            : row.cancel_rate >= 35
            ? "text-amber-300 bg-amber-500/15 border-amber-500/30"
            : "text-emerald-300 bg-emerald-500/15 border-emerald-500/30";

        return (
          <div key={String(row.label)} className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-medium text-slate-200 whitespace-nowrap">{String(row.label)}</span>
                <span className="text-[11px] text-slate-400 whitespace-nowrap">
                  ({formatNumber(row.bookings)} · {formatNumber(row.share_pct, 1)}%)
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] text-slate-400">
                  Hilang: <strong className="text-slate-200">{formatCompactEuro(row.lost_revenue)}</strong>
                </span>
                <span className={`rounded-md border px-1.5 py-0.5 text-[11px] font-semibold ${riskBadge}`}>
                  {formatNumber(row.cancel_rate, 1)}% batal
                </span>
              </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColors}`}
                style={{ width: `${Math.max(2, pct)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function SeasonalityAdrChart({ data }: { data: GroupRow[] }) {
  if (!data.length) return null;
  const maxAdr = Math.max(...data.map((d) => d.avg_adr), 1);
  const maxBookings = Math.max(...data.map((d) => d.bookings), 1);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>ADR Rata-rata (€) &amp; Volume Kedatangan per Bulan Kalender</span>
        <span className="text-amber-300">Puncak Musim Panas: Jul–Agu</span>
      </div>
      <div className="grid grid-cols-12 items-end gap-1.5 h-44 pt-4">
        {data.map((d) => {
          const barH = Math.max(12, Math.round((d.avg_adr / maxAdr) * 110));
          const volOpacity = 0.45 + 0.55 * (d.bookings / maxBookings);
          const isPeak = d.avg_adr >= 120;
          return (
            <div key={String(d.label)} className="flex flex-col items-center gap-1 group">
              <span className="text-[10px] font-medium text-slate-300">
                €{Math.round(d.avg_adr)}
              </span>
              <div
                className={`w-full max-w-[28px] rounded-t-md transition-all ${
                  isPeak
                    ? "bg-gradient-to-t from-amber-600 to-amber-400"
                    : "bg-gradient-to-t from-sky-700 to-cyan-400"
                }`}
                style={{ height: `${barH}px`, opacity: volOpacity }}
                title={`${d.label}: ADR €${d.avg_adr} | ${formatNumber(d.bookings)} reservasi | Batal ${d.cancel_rate}%`}
              />
              <span className="text-[10px] text-slate-400">{d.short_label ?? String(d.label).slice(0, 3)}</span>
              <span className="text-[9px] text-rose-400/90">{Math.round(d.cancel_rate)}%</span>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-2">
        <span>Bar: ADR rata-rata (€)</span>
        <span>Angka merah bawah: Tingkat pembatalan (%)</span>
      </div>
    </div>
  );
}
