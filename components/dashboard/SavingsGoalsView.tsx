"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Check,
  Trash2,
  Landmark,
  Target,
  Lightbulb,
  Sparkles,
  Calendar,
  X,
} from "lucide-react";
import { useFinance, formatRupiah } from "@/context/FinanceContext";

function toAmount(str: string): number {
  return parseInt(str.replace(/[^0-9]/g, ""), 10);
}

function formatInput(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10).toLocaleString("id-ID") : "";
}

function getDaysUntil(dateStr: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

function formatDeadlineLabel(deadline: string): string {
  if (!deadline) return "No target date";
  if (/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    const d = new Date(`${deadline}T00:00:00`);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    }
  }
  return deadline;
}

export default function SavingsGoalsView() {
  const { goals, summary, addGoal, depositToGoal, deleteGoal } = useFinance();

  // Create-goal modal
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [targetStr, setTargetStr] = useState("");
  const [startStr, setStartStr] = useState("");
  const [deadline, setDeadline] = useState("");
  const [addError, setAddError] = useState("");

  // Deposit modal
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositError, setDepositError] = useState("");

  const selectedGoal = goals.find((g) => g.id === selectedGoalId) || null;

  const totalSaved = goals.reduce((sum, g) => sum + g.current, 0);
  const completedCount = goals.filter((g) => g.current >= g.target).length;
  const activeCount = goals.length - completedCount;

  // Live daily recommendation for Create New Target modal
  const liveDailyRecommendation = useMemo(() => {
    const targetAmt = toAmount(targetStr) || 0;
    const startAmt = toAmount(startStr) || 0;
    const remaining = Math.max(0, targetAmt - startAmt);
    const days = getDaysUntil(deadline);
    if (!remaining || !days) return null;
    const daily = Math.max(1000, Math.ceil(remaining / days / 1000) * 1000);
    return { daily, days };
  }, [targetStr, startStr, deadline]);

  const todayISO = new Date().toISOString().slice(0, 10);

  const resetAddForm = () => {
    setTitle("");
    setSubtitle("");
    setTargetStr("");
    setStartStr("");
    setDeadline("");
    setAddError("");
    setShowAdd(false);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const result = addGoal({
      title,
      subtitle,
      target: toAmount(targetStr),
      current: startStr ? toAmount(startStr) : 0,
      deadline,
    });
    if (!result.ok) {
      setAddError(result.error || "Could not create this goal.");
      return;
    }
    resetAddForm();
  };

  const closeDeposit = () => {
    setSelectedGoalId(null);
    setDepositAmount("");
    setDepositError("");
  };

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalId) return;
    const result = depositToGoal(selectedGoalId, toAmount(depositAmount));
    if (!result.ok) {
      setDepositError(result.error || "Could not save this deposit.");
      return;
    }
    closeDeposit();
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete the goal "${name}"? This cannot be undone.`)) {
      deleteGoal(id);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Clean Minimalist Header + Slim Summary Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E3E1D8] text-[10px] font-bold tracking-wider uppercase text-[#4B6153]">
            <Landmark className="w-3 h-3" />
            <span>MILESTONE RESERVES</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#163020] tracking-tight mt-2">
            Wealth &amp; Milestones
          </h1>
          <p className="text-xs sm:text-sm text-[#59685E] mt-1 max-w-md">
            Set purposeful targets and track your savings pace with clarity.
          </p>
        </div>

        {/* Slim Summary Card */}
        <div className="bg-white rounded-2xl border border-[#E5E3DA] px-5 py-3.5 shadow-2xs flex items-center gap-5 self-start md:self-auto">
          <div>
            <p className="text-[10px] font-bold tracking-wider uppercase text-[#6D7C72]">
              Total Saved
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-[#163020] tabular-nums mt-0.5">
              {formatRupiah(totalSaved)}
            </p>
          </div>
          <div className="h-8 w-px bg-[#ECEAE2]" />
          <div>
            <p className="text-[10px] font-bold tracking-wider uppercase text-[#6D7C72]">
              Status
            </p>
            <p className="text-xs sm:text-sm font-bold text-[#163020] mt-0.5">
              {activeCount} Active {activeCount === 1 ? "Goal" : "Goals"}
            </p>
          </div>
        </div>
      </div>

      {/* Goals Grid (Clean, Spacious Whitespace) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((g) => {
          const percent = Math.min(100, Math.round((g.current / g.target) * 100));
          const reached = g.current >= g.target;
          const left = Math.max(0, g.target - g.current);
          const daysForTip = getDaysUntil(g.deadline) ?? Math.max(1, summary.daysLeft);
          const dailyTipAmount =
            left > 0 ? Math.max(1000, Math.ceil(left / daysForTip / 1000) * 1000) : 0;

          return (
            <div
              key={g.id}
              className="bg-white rounded-3xl p-6 border border-[#E5E3DA] shadow-2xs flex flex-col justify-between"
            >
              <div>
                {/* Top Icon + Date Badge */}
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-full bg-[#EAF3EC] text-[#163020] flex items-center justify-center flex-shrink-0">
                    <Target className="w-4 h-4" />
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-3 py-1 rounded-full ${
                      reached
                        ? "bg-[#EAF3EC] text-[#163020]"
                        : "bg-[#F5F4EE] text-[#59685E] border border-[#E5E3DA]"
                    }`}
                  >
                    {reached && <Check className="w-3 h-3 stroke-[3]" />}
                    {reached ? "Goal Reached" : `Target: ${formatDeadlineLabel(g.deadline)}`}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="text-lg font-bold text-[#163020] mt-4 leading-snug">
                  {g.title}
                </h3>
                {g.subtitle && (
                  <p className="text-xs text-[#6B7970] mt-1 leading-relaxed">
                    {g.subtitle}
                  </p>
                )}

                {/* Progress Amount & Bar */}
                <div className="mt-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-xl font-extrabold text-[#163020] tabular-nums">
                        {formatRupiah(g.current)}
                      </span>
                      <span className="text-xs text-[#6B7970] tabular-nums">
                        / {formatRupiah(g.target)}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#163020] tabular-nums">
                      {percent}%
                    </span>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-[#ECEAE2] overflow-hidden mt-2.5">
                    <div
                      className="h-full rounded-full bg-[#163020] transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {/* Smart Tip Highlight Box (Soft Light Green) */}
                {!reached && dailyTipAmount > 0 && (
                  <div className="mt-4 flex items-start gap-2 bg-[#EAF3EC] border border-[#CFE3D3] text-[#163020] rounded-2xl px-3.5 py-2.5 text-xs font-medium leading-snug">
                    <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#163020]" />
                    <span>
                      Tip: Save <strong>{formatRupiah(dailyTipAmount)}/day</strong>
                      {g.deadline
                        ? ` to reach your target by ${formatDeadlineLabel(g.deadline)}.`
                        : " to stay on track."}
                    </span>
                  </div>
                )}
              </div>

              {/* Action Row */}
              <div className="pt-5 mt-5 border-t border-[#F0EFE9] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedGoalId(g.id)}
                  className="flex-1 py-2.5 px-4 rounded-full text-xs font-bold text-white bg-[#163020] hover:bg-[#0F2317] transition-colors cursor-pointer"
                >
                  + Add Savings
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(g.id, g.title)}
                  className="p-2.5 rounded-full text-gray-400 hover:text-[#B4491F] hover:bg-[#FBE9E2] transition-colors cursor-pointer"
                  aria-label={`Delete ${g.title}`}
                  title="Delete goal"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {/* Create New Target Card */}
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="border-2 border-dashed border-[#D6D3C7] bg-white/60 hover:bg-white rounded-3xl p-6 flex flex-col items-center justify-center text-center min-h-[240px] transition-colors cursor-pointer group"
        >
          <div className="w-11 h-11 rounded-full bg-[#EAF3EC] group-hover:bg-[#DCEBDD] flex items-center justify-center text-[#163020] transition-colors mb-3">
            <Plus className="w-5 h-5" />
          </div>
          <p className="text-base font-bold text-[#163020]">Create New Target</p>
          <p className="text-xs text-[#6B7970] mt-1 max-w-[220px] leading-relaxed">
            Add a new savings milestone with a custom target date.
          </p>
        </button>
      </div>

      {/* Create New Target Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-[#E5E3DA] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#163020]">
                  Create New Target
                </h3>
                <p className="text-xs text-[#6B7970]">
                  Set your goal amount and target date to calculate your daily pace.
                </p>
              </div>
              <button
                type="button"
                onClick={resetAddForm}
                className="p-2 rounded-full text-gray-400 hover:text-[#163020] hover:bg-[#F5F4EE] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="text-[11px] font-semibold text-[#59685E] block mb-1">
                  Target Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vacation Fund"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF9F5] text-sm font-medium text-[#163020] focus:outline-none focus:border-[#163020]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#59685E] block mb-1">
                  Description (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Concert & holiday trip"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF9F5] text-sm font-medium text-[#163020] focus:outline-none focus:border-[#163020]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#59685E] block mb-1">
                    Target Amount (Rp) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#163020]">
                      Rp
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      placeholder="0"
                      value={targetStr}
                      onChange={(e) => setTargetStr(formatInput(e.target.value))}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF9F5] text-sm font-bold text-[#163020] focus:outline-none focus:border-[#163020]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#59685E] block mb-1">
                    Initial Savings (optional)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#163020]">
                      Rp
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={startStr}
                      onChange={(e) => setStartStr(formatInput(e.target.value))}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF9F5] text-sm font-bold text-[#163020] focus:outline-none focus:border-[#163020]"
                    />
                  </div>
                </div>
              </div>

              {/* Interactive Date Picker */}
              <div>
                <label className="text-[11px] font-semibold text-[#59685E] block mb-1">
                  Target Achievement Date *
                </label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    min={todayISO}
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[#DFDBD0] bg-[#FAF9F5] text-sm font-medium text-[#163020] focus:outline-none focus:border-[#163020]"
                  />
                  <Calendar className="w-4 h-4 text-[#59685E] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Live Calculation Banner */}
              {liveDailyRecommendation && (
                <div className="flex items-start gap-2.5 bg-[#EAF3EC] border border-[#CFE3D3] text-[#163020] rounded-2xl px-4 py-3 text-xs font-medium leading-relaxed">
                  <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#163020]" />
                  <span>
                    Recommendation: You need to save about{" "}
                    <strong>{formatRupiah(liveDailyRecommendation.daily)}/day</strong>{" "}
                    for {liveDailyRecommendation.days}{" "}
                    {liveDailyRecommendation.days === 1 ? "day" : "days"} to reach your
                    target on {formatDeadlineLabel(deadline)}.
                  </span>
                </div>
              )}

              {addError && (
                <p className="text-xs font-semibold text-[#B4491F] bg-[#FBE9E2] rounded-xl px-3.5 py-2">
                  {addError}
                </p>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetAddForm}
                  className="w-1/2 py-2.5 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 text-xs font-bold text-white bg-[#163020] hover:bg-[#0F2317] rounded-full shadow-xs cursor-pointer"
                >
                  Save Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Deposit Modal */}
      {selectedGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-[#E5E3DA]">
            <h3 className="text-base font-bold text-[#163020]">Add to Savings</h3>
            <p className="text-xs text-[#6B7970] mt-0.5 mb-4">
              Allocate funds toward &quot;{selectedGoal.title}&quot;.
            </p>

            <form onSubmit={handleDeposit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-[#59685E] block mb-1">
                  Deposit Amount (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  autoFocus
                  placeholder="e.g. 50.000"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(formatInput(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFDBD0] bg-[#FAF9F5] text-base font-extrabold text-[#163020] focus:outline-none focus:border-[#163020]"
                />
              </div>

              {depositError && (
                <p className="text-xs font-semibold text-[#B4491F] bg-[#FBE9E2] rounded-xl px-3 py-2">
                  {depositError}
                </p>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeDeposit}
                  className="w-1/2 py-2.5 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 text-xs font-bold text-white bg-[#163020] hover:bg-[#0F2317] rounded-full shadow-xs cursor-pointer"
                >
                  Save Deposit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
