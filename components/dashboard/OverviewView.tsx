"use client";

import React from "react";
import {
  ArrowRight,
  ChevronRight,
  Landmark,
  Utensils,
  Home,
  Train,
  BookOpen,
  ShoppingBag,
  Shield,
  Calendar,
  Plus,
  CheckCircle2,
  Clock,
  TrendingDown,
} from "lucide-react";
import {
  useFinance,
  formatRupiah,
  formatShortDate,
  describeDate,
  parseISODate,
} from "@/context/FinanceContext";

interface OverviewViewProps {
  onSwitchTab: (tab: string) => void;
  onOpenAddExpense: () => void;
  simulationMode?: boolean;
  onToggleSimulation?: () => void;
}

function dueLabel(daysUntil: number, dueDate: string): string {
  const date = formatShortDate(dueDate);
  if (daysUntil < 0) return `Overdue since ${date}`;
  if (daysUntil === 0) return "Due today";
  if (daysUntil === 1) return "Due tomorrow";
  return `Due in ${daysUntil} days`;
}

function getCategoryVisual(category: string) {
  const c = category.toLowerCase();
  if (
    c.includes("food") ||
    c.includes("drink") ||
    c.includes("makan") ||
    c.includes("warteg")
  ) {
    return {
      Icon: Utensils,
      bg: "bg-[#FEF1D6]",
      text: "text-[#B47B22]",
      bar: "bg-[#E5A93B]",
    };
  }
  if (
    c.includes("accom") ||
    c.includes("kost") ||
    c.includes("hous") ||
    c.includes("rent")
  ) {
    return {
      Icon: Home,
      bg: "bg-[#E2F3E8]",
      text: "text-[#244833]",
      bar: "bg-[#244833]",
    };
  }
  if (c.includes("transport") || c.includes("krl") || c.includes("gojek")) {
    return {
      Icon: Train,
      bg: "bg-[#E4EFE8]",
      text: "text-[#244833]",
      bar: "bg-[#2E6B47]",
    };
  }
  if (
    c.includes("acad") ||
    c.includes("edu") ||
    c.includes("print") ||
    c.includes("kuliah")
  ) {
    return {
      Icon: BookOpen,
      bg: "bg-[#FBEAE5]",
      text: "text-[#B84A39]",
      bar: "bg-[#D96B43]",
    };
  }
  if (c.includes("emerg") || c.includes("saving")) {
    return {
      Icon: Shield,
      bg: "bg-[#E8EFEA]",
      text: "text-[#1E3A2B]",
      bar: "bg-[#1E3A2B]",
    };
  }
  return {
    Icon: ShoppingBag,
    bg: "bg-[#F3EFE6]",
    text: "text-[#71542B]",
    bar: "bg-[#B47B22]",
  };
}

export default function OverviewView({
  onSwitchTab,
  onOpenAddExpense,
  simulationMode = false,
  onToggleSimulation,
}: OverviewViewProps) {
  const { income, transactions, summary } = useFinance();
  const {
    today,
    daysLeft,
    totalSpent,
    remaining,
    percentSpent,
    percentRemaining,
    spentToday,
    balanceAtDayStart,
    dailyLimit,
    leftToday,
    unallocated,
    categoryStats,
    last7Days,
    bills,
  } = summary;

  const todayDate = parseISODate(today);
  const formattedToday = todayDate.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const totalCycleDays = 30;
  const cycleDay = Math.max(1, Math.min(totalCycleDays, totalCycleDays - daysLeft));
  const overToday = leftToday < 0;

  const recent = transactions.slice(0, 4);
  const upcomingBills = bills.filter((b) => !b.paid);
  const totalUnpaidBills = upcomingBills.reduce((acc, b) => acc + b.amount, 0);
  const envelopes = categoryStats.slice(0, 4);

  // Format daily limit cleanly so "Rp" sits on the baseline like the mockup
  const displayedDailyLimit = simulationMode
    ? Math.round(dailyLimit * 1.1)
    : dailyLimit;
  const dailyLimitNumber = formatRupiah(displayedDailyLimit)
    .replace(/^Rp\s*/i, "")
    .trim();

  // Dotted Speedometer Gauge: 28 ticks around a circle
  const totalTicks = 28;
  const activeTickIndex = Math.max(
    0,
    Math.min(totalTicks - 1, Math.round((daysLeft / totalCycleDays) * totalTicks) - 1)
  );

  // Cumulative Spend Velocity chart points (built strictly from real useFinance data)
  const chartPoints = (() => {
    const baseTotal = Math.max(
      0,
      totalSpent - last7Days.reduce((s, d) => s + d.total, 0)
    );
    let running = baseTotal;
    return last7Days.map((d, idx) => {
      running += d.total;
      const dayNum = Math.max(1, cycleDay - (last7Days.length - 1 - idx));
      return {
        label: idx === last7Days.length - 1 ? `Day ${cycleDay} (Today)` : `Day ${dayNum}`,
        actual: running,
        limit: Math.round((dayNum / totalCycleDays) * Math.max(income, 1)),
        isToday: d.isToday,
      };
    });
  })();

  const expectedLinearToday = Math.round(
    (cycleDay / totalCycleDays) * Math.max(income, 1)
  );
  const variance = expectedLinearToday - totalSpent;

  const maxChartVal = Math.max(
    1,
    income || 1,
    ...chartPoints.map((p) => Math.max(p.actual, p.limit))
  );
  const svgW = 520;
  const svgH = 185;
  const padX = 24;
  const padY = 24;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padY * 2;

  const getX = (idx: number) =>
    padX + (idx / Math.max(1, chartPoints.length - 1)) * plotW;
  const getY = (val: number) =>
    padY + plotH - (Math.min(val, maxChartVal) / maxChartVal) * plotH;

  const actualPath = chartPoints
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${getX(i).toFixed(1)} ${getY(p.actual).toFixed(1)}`
    )
    .join(" ");
  const actualAreaPath = `${actualPath} L ${getX(
    chartPoints.length - 1
  ).toFixed(1)} ${(padY + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(
    padY + plotH
  ).toFixed(1)} Z`;
  const limitPath = chartPoints
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${getX(i).toFixed(1)} ${getY(p.limit).toFixed(1)}`
    )
    .join(" ");

  const lastPt = chartPoints[chartPoints.length - 1];
  const lastX = getX(chartPoints.length - 1);
  const lastY = getY(lastPt?.actual ?? 0);

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-4 sm:space-y-5 animate-in fade-in duration-200">
      {/* ================= TOP OVERVIEW HEADER ================= */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 max-w-full bg-[#FAF8F5]/95 px-3 py-1.5 rounded-2xl sm:rounded-full text-[11px] font-semibold text-[#1E3A2B] shadow-2xs">
          <span className="" />
          <span className="leading-snug">
            • {formattedToday} • Cycle Day {cycleDay} /{" "}
            {totalCycleDays}
          </span>
        </div>


        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-0.5">
          <h1 className="text-2xl sm:text-[30px] font-extrabold tracking-tight drop-shadow-2xs">
            Academic Liquidity Matrix
          </h1>


        </div>
      </div>

      {/* ================= ROW 1: HERO CARD + CYCLE LIQUIDITY ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* HERO CARD: ACADEMIC LIQUIDITY MATRIX (8 cols) */}
        <div className="lg:col-span-8 min-w-0 bg-gradient-to-br from-[#1D3B2A] via-[#1B3828] to-[#152D1F] text-white rounded-3xl p-5 sm:p-7 shadow-lg border border-[#2C543D] flex flex-col justify-between">
          <div>
            {/* Card Top Bar */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2A4D38] border border-[#3A684C] text-[11px] font-semibold text-emerald-100">
                  <Clock className="w-3 h-3 text-[#E5A93B]" />
                  <span>
                    Day {cycleDay} of {totalCycleDays} •{" "}
                    {overToday ? "Over Pace" : "On Track"}
                  </span>
                </span>
                <p className="mt-3 text-xs font-medium text-emerald-100/75">
                  Safe-to-Spend Ceiling (Today)
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-200/70">
                  Formula Engine
                </p>
                <p className="text-xs font-semibold text-emerald-100 mt-0.5">
                  {formatRupiah(Math.max(0, balanceAtDayStart))} ÷ {daysLeft}{" "}
                  {daysLeft === 1 ? "day" : "days"} left
                </p>
              </div>
            </div>

            {/* Hero Value + Dotted Speedometer Gauge */}
            <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6">
              <div className="max-w-md min-w-0">
                <p className="text-3xl sm:text-[48px] font-extrabold tracking-tight leading-none break-words">
                  <span className="text-base sm:text-lg font-bold text-emerald-100/85 mr-1.5">
                    Rp
                  </span>
                  {dailyLimitNumber}
                </p>
                <p className="mt-3 text-xs text-emerald-100/75 leading-relaxed">
                  Current daily burn quota calculated dynamically against
                  remaining liquid allowance and mandatory fixed reserves.
                </p>
              </div>

              {/* Dotted Speedometer / Gauge Meter */}
              <div className="flex flex-col items-center flex-shrink-0">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg
                    viewBox="0 0 140 140"
                    className="w-full h-full -rotate-90"
                    aria-hidden="true"
                  >
                    {Array.from({ length: totalTicks }).map((_, i) => {
                      const angle = (i / totalTicks) * 360;
                      const isMarker = i === activeTickIndex;
                      const isActive = i <= activeTickIndex;
                      return (
                        <rect
                          key={i}
                          x={isMarker ? "68" : "68.75"}
                          y={isMarker ? "3" : "6"}
                          width={isMarker ? "4" : "2.5"}
                          height={isMarker ? "13" : "9"}
                          rx="1.5"
                          fill={
                            isMarker
                              ? "#F5B849"
                              : isActive
                              ? "#A78B43"
                              : "#325942"
                          }
                          transform={`rotate(${angle} 70 70)`}
                        />
                      );
                    })}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-extrabold text-[#F0B449] leading-none">
                      {daysLeft}
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-100/75 mt-1">
                      Days Left
                    </span>
                  </div>
                </div>
                <p className="text-[11px] font-semibold text-emerald-100/80 -mt-1">
                  {percentRemaining}% Month Preserved
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Indicators Row */}
          <div className="mt-6 bg-[#244833]/80 border border-[#336045] rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <div className="flex flex-wrap items-center gap-4 sm:gap-10">
              <div>
                <p className="text-[10px] font-medium text-emerald-100/70">
                  Spent Today
                </p>
                <p className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                  {formatRupiah(spentToday)}
                </p>
              </div>
              <div className="h-7 w-px bg-[#376349]" />
              <div>
                <p className="text-[10px] font-medium text-emerald-100/70">
                  Remaining Today
                </p>
                <p
                  className={`text-sm sm:text-base font-extrabold mt-0.5 ${
                    overToday ? "text-[#F4846E]" : "text-[#F0B449]"
                  }`}
                >
                  {overToday
                    ? `-${formatRupiah(-leftToday)}`
                    : formatRupiah(leftToday)}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2E583F] border border-[#3E7052] text-[11px] font-semibold text-emerald-100">
              <TrendingDown className="w-3.5 h-3.5 text-emerald-300" />
              <span>-{percentSpent}% burn rate</span>
            </span>
          </div>
        </div>

        {/* CYCLE LIQUIDITY (4 cols) */}
        <div className="lg:col-span-4 bg-[#FAF8F5] rounded-3xl p-6 border border-[#E7EDE7] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-[#1E3A2B]">
                Cycle Liquidity
              </h2>
              <div className="w-8 h-8 rounded-full bg-[#EFECE4] text-[#5B6D60] flex items-center justify-center">
                <Landmark className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-3">
              {/* Total Allowance */}
              <div className="bg-[#F2EFE7] rounded-2xl p-4">
                <div className="flex items-center justify-between text-[11px] text-[#6E7F73] font-medium">
                  <span>Total Allowance</span>
                  <span>Baseline</span>
                </div>
                <p className="mt-1 text-xl font-extrabold text-[#1E3A2B]">
                  {formatRupiah(income)}
                </p>
                <div className="mt-2.5 w-full h-1.5 rounded-full bg-[#DFE4DF] overflow-hidden">
                  <div className="h-full w-full bg-[#1D3B2A] rounded-full" />
                </div>
              </div>

              {/* Spent Month-to-Date */}
              <div className="bg-[#F2EFE7] rounded-2xl p-4">
                <div className="flex items-center justify-between text-[11px] font-medium">
                  <span className="text-[#6E7F73]">Spent Month-to-Date</span>
                  <span className="text-[#B47B22] font-bold">
                    {percentSpent}% consumed
                  </span>
                </div>
                <p className="mt-1 text-xl font-extrabold text-[#8C3B2B]">
                  {formatRupiah(totalSpent)}
                </p>
                <div className="mt-2.5 w-full h-1.5 rounded-full bg-[#E5DFD5] overflow-hidden">
                  <div
                    className="h-full bg-[#B84A39] rounded-full transition-all"
                    style={{ width: `${Math.min(100, percentSpent)}%` }}
                  />
                </div>
              </div>

              {/* Liquid Buffer Reserve */}
              <div className="bg-[#F2EFE7] rounded-2xl p-4">
                <div className="flex items-center justify-between text-[11px] text-[#6E7F73] font-medium">
                  <span>Liquid Buffer Reserve</span>
                  <span>{unallocated > 0 ? "Unallocated" : "Remaining"}</span>
                </div>
                <p className="mt-1 text-xl font-extrabold text-[#1E3A2B]">
                  {formatRupiah(remaining)}
                </p>
                <div className="mt-2.5 w-full h-1.5 rounded-full bg-[#DFE4DF] overflow-hidden">
                  <div
                    className="h-full bg-[#244833] rounded-full transition-all"
                    style={{
                      width: `${Math.max(0, Math.min(100, percentRemaining))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#EAECE7] flex items-center justify-between text-[11px]">
            <span className="text-[#6E7F73]">Monthly Cycle</span>
            <button
              type="button"
              onClick={() => onSwitchTab("budget")}
              className="font-bold text-[#1E3A2B] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>Audit breakdown</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ================= ROW 2: CUMULATIVE SPEND VELOCITY + STUDENT ENVELOPES ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* CUMULATIVE SPEND VELOCITY (7 cols) */}
        <div className="lg:col-span-7 min-w-0 bg-[#FAF8F5] rounded-3xl p-5 sm:p-6 border border-[#E7EDE7] shadow-2xs flex flex-col justify-between overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
            <div className="max-w-xs">
              <h2 className="text-base font-extrabold text-[#1E3A2B]">
                Cumulative Spend Velocity
              </h2>
              <p className="mt-1 text-[11px] text-[#6E7F73] leading-relaxed">
                Trajectory benchmark against the optimal theoretical burn
                ceiling ({formatRupiah(dailyLimit)}/day).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                  variance >= 0
                    ? "bg-[#CDEFD7] text-[#1D5430]"
                    : "bg-[#FBE9E2] text-[#B4491F]"
                }`}
              >
                {variance === 0
                  ? "Rp 0 Variance (Exact Parity)"
                  : variance > 0
                  ? `${formatRupiah(variance)} Under Limit`
                  : `${formatRupiah(-variance)} Over Limit`}
              </span>
              <div className="flex items-center gap-3 text-[10px] font-semibold text-[#5B6D60]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#1D3B2A] inline-block" />
                  Actual Cumulative
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 border-t border-dashed border-[#8B9E91] inline-block" />
                  Safe Linear Limit
                </span>
              </div>
            </div>
          </div>

          <div className="relative w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-40 sm:h-52"
              role="img"
              aria-label="Cumulative Spend Velocity chart"
            >
              <defs>
                <linearGradient id="spendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1D3B2A" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#1D3B2A" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padY + plotH * (1 - ratio);
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    y1={y}
                    x2={svgW - padX}
                    y2={y}
                    stroke="#E5EAE5"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Safe Linear Limit (Dotted) */}
              <path
                d={limitPath}
                fill="none"
                stroke="#7D8F82"
                strokeWidth="1.75"
                strokeDasharray="4 4"
              />

              {/* Actual Cumulative Area & Line */}
              <path d={actualAreaPath} fill="url(#spendAreaGrad)" />
              <path
                d={actualPath}
                fill="none"
                stroke="#1D3B2A"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Vertical Drop Dotted Line at Today */}
              <line
                x1={lastX}
                y1={lastY}
                x2={lastX}
                y2={padY + plotH}
                stroke="#BFCAC1"
                strokeWidth="1.25"
                strokeDasharray="3 3"
              />

              {/* Highlight Node at Today */}
              <circle
                cx={lastX}
                cy={lastY}
                r="5"
                fill="#1D3B2A"
                stroke="#FFFFFF"
                strokeWidth="2"
              />

              {/* Annotation Badge */}
              <g
                transform={`translate(${Math.max(
                  12,
                  Math.min(lastX - 155, svgW - 185)
                )}, ${Math.max(4, lastY - 40)})`}
              >
                <rect
                  width="175"
                  height="28"
                  rx="14"
                  fill="#FFFFFF"
                  stroke="#DCE5DE"
                  strokeWidth="1"
                />
                <circle cx="14" cy="14" r="3.5" fill="#1D3B2A" />
                <text
                  x="24"
                  y="17.5"
                  fontSize="10"
                  fontWeight="700"
                  fill="#1E3A2B"
                >
                  Day {cycleDay}: {formatRupiah(totalSpent)}{" "}
                  {variance >= 0 ? "On Target" : "Over"}
                </text>
              </g>

              {/* X-Axis Labels */}
              {chartPoints.map((p, i) => (
                <text
                  key={i}
                  x={getX(i)}
                  y={svgH - 4}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight={p.isToday ? "700" : "500"}
                  fill={p.isToday ? "#1E3A2B" : "#7A8E80"}
                >
                  {p.label}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* STUDENT ENVELOPES (5 cols) */}
        <div className="lg:col-span-5 bg-[#FAF8F5] rounded-3xl p-6 border border-[#E7EDE7] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-extrabold text-[#1E3A2B]">
                  Student Envelopes
                </h2>
                <p className="text-[11px] text-[#6E7F73]">
                  Allocated operational categories
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#EFECE4] text-[10px] font-bold text-[#495B4E] whitespace-nowrap">
                {categoryStats.length} Envelopes Active
              </span>
            </div>

            {envelopes.length === 0 ? (
              <p className="text-xs text-[#6E7F73] py-6 text-center">
                No budget envelopes configured yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {envelopes.map((c) => {
                  const visual = getCategoryVisual(c.name);
                  const CatIcon = visual.Icon;
                  return (
                    <div
                      key={c.id}
                      className="bg-[#F2EFE7] rounded-2xl p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-full ${visual.bg} ${visual.text} flex items-center justify-center flex-shrink-0`}
                          >
                            <CatIcon className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-xs font-bold text-[#1E3A2B] truncate">
                                {c.name}
                              </p>
                              {c.percent >= 100 && !c.over && (
                                <span className="px-1.5 py-0.5 rounded-full bg-[#1D3B2A] text-white text-[9px] font-bold">
                                  Paid
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-[#6E7F73]">
                              Remaining {formatRupiah(Math.max(0, c.remaining))}
                            </p>
                          </div>
                        </div>

                        <div className="text-right flex-shrink-0">
                          <p className="text-xs font-extrabold text-[#1E3A2B]">
                            {formatRupiah(c.spent)}
                          </p>
                          <p className="text-[10px] text-[#7A8E80]">
                            / {formatRupiah(c.budget)}
                          </p>
                        </div>
                      </div>

                      <div className="w-full h-1.5 rounded-full bg-[#E1DFD7] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            c.over ? "bg-[#C84332]" : visual.bar
                          }`}
                          style={{ width: `${Math.min(100, c.percent)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSwitchTab("budget")}
            className="mt-4 w-full py-2.5 rounded-full bg-[#EFECE4] hover:bg-[#E5E1D6] text-xs font-bold text-[#1E3A2B] transition-colors cursor-pointer"
          >
            Adjust Envelope Limits
          </button>
        </div>
      </div>

      {/* ================= ROW 3: RECENT LIVE LEDGER + UPCOMING OBLIGATIONS ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* RECENT LIVE LEDGER (7 cols) */}
        <div className="lg:col-span-7 bg-[#FAF8F5] rounded-3xl p-6 border border-[#E7EDE7] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold text-[#1E3A2B]">
                Recent Live Ledger
              </h2>
              <p className="text-[11px] text-[#6E7F73]">
                Real-time debits logged against envelopes
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab("expenses")}
              className="text-xs font-bold text-[#1E3A2B] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View All Ledger</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recent.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs text-[#6E7F73]">
                No expenses recorded yet.
              </p>
              <button
                type="button"
                onClick={onOpenAddExpense}
                className="mt-3 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#1D3B2A] hover:bg-[#14291D] cursor-pointer"
              >
                Add your first expense
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recent.map((t) => {
                const visual = getCategoryVisual(t.category);
                const CatIcon = visual.Icon;
                const catStat = categoryStats.find(
                  (c) => c.name.toLowerCase() === t.category.toLowerCase()
                );
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F3EFE6]/70 hover:bg-[#EFE9DC] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full ${visual.bg} ${visual.text} flex items-center justify-center flex-shrink-0`}
                      >
                        <CatIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#1E3A2B] truncate">
                          {t.name}
                        </p>
                        <p className="text-[11px] text-[#6E7F73] truncate">
                          {t.category} • {describeDate(t.date, today)}
                          {t.note ? ` • ${t.note}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <p
                        className={`text-xs sm:text-sm font-extrabold whitespace-nowrap ${
                          t.type === "income"
                            ? "text-emerald-600"
                            : "text-red-600"
                        }`}
                      >
                        {t.type === "income"
                          ? `+${formatRupiah(t.amount)}`
                          : `-${formatRupiah(t.amount)}`}
                      </p>
                      {catStat && (
                        <p className="text-[10px] text-[#7A8E80]">
                          Balance: {formatRupiah(Math.max(0, catStat.remaining))}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* UPCOMING OBLIGATIONS (5 cols) */}
        <div className="lg:col-span-5 bg-[#FAF8F5] rounded-3xl p-6 border border-[#E7EDE7] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-extrabold text-[#1E3A2B]">
                  Upcoming Obligations
                </h2>
                <p className="text-[11px] text-[#6E7F73]">
                  Fixed academic cycle liabilities
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSwitchTab("bills")}
                className="w-8 h-8 rounded-full bg-[#EFECE4] hover:bg-[#E4DFD3] text-[#5B6D60] flex items-center justify-center cursor-pointer"
                aria-label="View all bills"
              >
                <Calendar className="w-4 h-4" />
              </button>
            </div>

            {upcomingBills.length === 0 ? (
              <p className="text-xs text-[#6E7F73] py-6 text-center">
                No unpaid bills for this cycle.
              </p>
            ) : (
              <div className="space-y-2.5">
                {upcomingBills.slice(0, 3).map((b) => {
                  const d = parseISODate(b.dueDate);
                  const monthShort = d
                    .toLocaleDateString("en-US", { month: "short" })
                    .toUpperCase();
                  return (
                    <div
                      key={b.id}
                      onClick={() => onSwitchTab("bills")}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F2EFE7] hover:bg-[#EAE5D9] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-full flex flex-col items-center justify-center flex-shrink-0 leading-none ${
                            b.overdue
                              ? "bg-[#FBE9E2] text-[#B4491F]"
                              : "bg-[#F7E9C6] text-[#8C5E14]"
                          }`}
                        >
                          <span className="text-xs font-extrabold">
                            {d.getDate()}
                          </span>
                          <span className="text-[8px] font-bold mt-0.5">
                            {monthShort}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E3A2B] truncate">
                            {b.name}
                          </p>
                          <p
                            className={`text-[10px] ${
                              b.overdue ? "text-[#B4491F]" : "text-[#6E7F73]"
                            }`}
                          >
                            {dueLabel(b.daysUntil, b.dueDate)}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <p className="text-xs font-extrabold text-[#1E3A2B]">
                          {formatRupiah(b.amount)}
                        </p>
                        <p className="text-[10px] text-[#7A8E80]">
                          {b.overdue ? "Overdue" : "Auto-reserved"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 bg-[#E4F2E8] border border-[#CBE4D2] rounded-2xl p-3.5 flex items-start gap-2.5 text-[11px] text-[#1E3A2B]">
            <CheckCircle2 className="w-4 h-4 text-[#244833] flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              All fixed commitments for this month (
              <span className="font-bold">{formatRupiah(totalUnpaidBills)}</span>{" "}
              total) are tracked against your active daily burn quota.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
