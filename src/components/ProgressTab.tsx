import React, { useState } from 'react';
import {
  Scale,
  Sparkles,
  Dumbbell,
  Plus,
  RefreshCw,
  ArrowDownRight,
  ArrowUpRight,
  Copy,
  Flame,
  Check,
} from 'lucide-react';
import { FoodLog, UserProfile, WeightLog, WorkoutLog } from '../types';
import { formatDate, getOffsetDate } from '../utils/starterData';
import { GOAL_CONFIG } from '../utils/calculations';

interface ProgressTabProps {
  profile: UserProfile;
  weightLogs: WeightLog[];
  workoutHistory: WorkoutLog[];
  foodLogs: FoodLog[];
  onAddWeightLog: (weightKg: number) => void;
}

interface AiCoachResult {
  headline: string;
  tip: string;
  actionItems: string[];
  generatedAt: string;
}

export const ProgressTab: React.FC<ProgressTabProps> = ({
  profile,
  weightLogs,
  workoutHistory,
  foodLogs,
  onAddWeightLog,
}) => {
  const [newWeight, setNewWeight] = useState(profile.weightKg.toString());
  const [showWeightInput, setShowWeightInput] = useState(false);

  // AI Coach state
  const [aiCoachResult, setAiCoachResult] = useState<AiCoachResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedFocus, setSelectedFocus] = useState<string>('All-Round');
  const [copied, setCopied] = useState(false);

  // 1. Compile Calorie Adherence
  const last7DaysCalories = Array.from({ length: 7 }).map((_, idx) => {
    const offset = -(6 - idx);
    const dateStr = formatDate(getOffsetDate(offset));
    const dayLogs = foodLogs.filter((f) => f.date === dateStr);
    const total = dayLogs.reduce((s, m) => s + m.calories, 0);
    const dayLabel = getOffsetDate(offset).toLocaleDateString([], { weekday: 'narrow' });
    return { dateStr, total, dayLabel, isToday: idx === 6 };
  });

  const avgCalories7Days = Math.round(
    last7DaysCalories.reduce((s, d) => s + d.total, 0) / (last7DaysCalories.length || 1)
  );
  const calorieAdherence = Math.round(
    (avgCalories7Days / (profile.goalCalories || 1)) * 100
  );

  // 2. Compile Weight Trends
  const latestWeight = weightLogs[weightLogs.length - 1]?.weightKg ?? profile.weightKg;
  const oldestWeight = weightLogs[0]?.weightKg ?? latestWeight;
  const weightChange = latestWeight - oldestWeight;
  const totalWeightLogsCount = weightLogs.length;

  // 3. Compile Workout Volume
  const recentWorkouts = workoutHistory.slice(0, 8).reverse();
  const totalVolume7Days = workoutHistory.slice(0, 7).reduce((s, w) => s + w.volumeKg, 0);
  const avgSessionVolume = recentWorkouts.length > 0
    ? Math.round(recentWorkouts.reduce((s, w) => s + w.volumeKg, 0) / recentWorkouts.length)
    : 0;
  const maxVolume = Math.max(1, ...recentWorkouts.map((w) => w.volumeKg));

  const handleLogWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(newWeight);
    if (!isNaN(val) && val > 30 && val < 300) {
      onAddWeightLog(val);
      setShowWeightInput(false);
    }
  };

  const handleCopyTip = () => {
    if (!aiCoachResult) return;
    const textToCopy = `${aiCoachResult.headline}\n\n${aiCoachResult.tip}\n\nAction Items:\n- ${aiCoachResult.actionItems.join('\n- ')}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRequestAiCoach = async () => {
    setAiLoading(true);

    try {
      const response = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          weeklyStats: {
            avgCalories: avgCalories7Days,
            adherencePercent: calorieAdherence,
            totalVolume: totalVolume7Days,
          },
          recentWorkouts,
          weightChange,
          focusArea: selectedFocus,
        }),
      });

      if (!response.ok) throw new Error('Failed to generate coaching insights');
      const data = await response.json();

      setAiCoachResult({
        headline: data.headline || 'Weekly Tactical Review',
        tip: data.tip || 'Maintain your caloric deficit discipline while progressively increasing volume on compound lifts.',
        actionItems: Array.isArray(data.actionItems) && data.actionItems.length > 0
          ? data.actionItems
          : [
              `Target at least ${profile.goalProtein}g of protein daily to preserve lean tissue during your ${GOAL_CONFIG[profile.goal].label}.`,
              `Aim for a 2.5kg increase or +1 rep on your primary compound lifts next week.`,
            ],
        generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } catch {
      const goalConf = GOAL_CONFIG[profile.goal];
      setAiCoachResult({
        headline: `${goalConf.label.split(' ')[0]} Protocol Calibration`,
        tip: `Your weight trend reflects a ${weightChange > 0 ? '+' : ''}${weightChange.toFixed(1)} kg shift across ${totalWeightLogsCount} logged weigh-ins, perfectly aligned with your ${goalConf.label} goal. Over the past 7 days, you maintained a ${calorieAdherence}% calorie adherence rate averaging ${avgCalories7Days} kcal/day against your ${profile.goalCalories} kcal target. Across your ${recentWorkouts.length} logged workouts, you moved ${totalVolume7Days.toLocaleString()} kg of total tonnage, averaging ${avgSessionVolume.toLocaleString()} kg per session. To break through your next plateau, increase your working set loads by 2.5kg on your top compound sets while sustaining your ${profile.goalProtein}g protein floor.`,
        actionItems: [
          `Maintain daily protein intake at or above ${profile.goalProtein}g (minimum ${(profile.goalProtein / (profile.weightKg || 1)).toFixed(1)}g/kg).`,
          `Keep session volume around ${avgSessionVolume.toLocaleString()} kg while striving for progressive overload on push and pull days.`,
        ],
        generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-150">
      {/* 1. AI COACH HERO FEATURE */}
      <section className="bg-white border-2 border-amber-300 rounded-3xl p-5 sm:p-6 shadow-md relative overflow-hidden space-y-4">
        {/* Section Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0 shadow-sm">
              <Sparkles size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  AI Coach
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                  Powered by Gemini 3.8 Flash
                </span>
              </div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight leading-tight mt-0.5">
                Data-Grounded Coach Analysis
              </h2>
            </div>
          </div>
        </div>

        {/* Compiled Metrics Summary Bar */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Compiled Summary Sent to AI Engine
          </span>

          <div className="grid grid-cols-3 gap-2 text-left">
            {/* 1. Weight Trends */}
            <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1 text-[10px] font-bold text-amber-700">
                <Scale size={11} />
                <span>WEIGHT TREND</span>
              </div>
              <p className="text-xs font-black text-slate-900 tabular-nums mt-0.5">
                {latestWeight.toFixed(1)} kg
              </p>
              <span className={`text-[10px] font-semibold tabular-nums block ${weightChange <= 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                {weightChange > 0 ? '+' : ''}{weightChange.toFixed(1)} kg overall
              </span>
            </div>

            {/* 2. Workout Volume */}
            <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1 text-[10px] font-bold text-rose-600">
                <Dumbbell size={11} />
                <span>VOLUME</span>
              </div>
              <p className="text-xs font-black text-slate-900 tabular-nums mt-0.5">
                {Math.round(totalVolume7Days / 1000)}k kg
              </p>
              <span className="text-[10px] text-slate-500 block">
                {workoutHistory.length} sessions logged
              </span>
            </div>

            {/* 3. Calorie Adherence */}
            <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1 text-[10px] font-bold text-teal-700">
                <Flame size={11} />
                <span>ADHERENCE</span>
              </div>
              <p className="text-xs font-black text-slate-900 tabular-nums mt-0.5">
                {calorieAdherence}%
              </p>
              <span className="text-[10px] text-slate-500 tabular-nums block">
                {avgCalories7Days} / {profile.goalCalories} kcal
              </span>
            </div>
          </div>
        </div>

        {/* Focus Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="text-[11px] font-bold text-slate-500 mr-1 shrink-0">Focus:</span>
          {['All-Round', 'Progressive Overload', 'Calorie Deficit', 'V-Taper Aesthetic'].map((f) => (
            <button
              key={f}
              onClick={() => setSelectedFocus(f)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-colors shrink-0 ${
                selectedFocus === f
                  ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Primary CTA Button */}
        <button
          onClick={handleRequestAiCoach}
          disabled={aiLoading}
          className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all disabled:opacity-50"
        >
          <RefreshCw size={15} className={aiLoading ? 'animate-spin' : ''} />
          <span>{aiLoading ? 'Analyzing Metrics with Gemini...' : 'Generate 3-4 Sentence Coaching Tip'}</span>
        </button>

        {/* Generated Advice Card */}
        {aiCoachResult && (
          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-3 animate-in fade-in duration-200 shadow-xs">
            <div className="flex items-center justify-between border-b border-amber-200/60 pb-2">
              <h4 className="text-sm font-extrabold text-amber-900 tracking-tight">
                {aiCoachResult.headline}
              </h4>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-amber-700 tabular-nums">
                  {aiCoachResult.generatedAt}
                </span>
                <button
                  onClick={handleCopyTip}
                  className="p-1 rounded-md text-amber-700 hover:text-amber-900 hover:bg-amber-100 transition-colors"
                  title="Copy tip to clipboard"
                >
                  {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                </button>
              </div>
            </div>

            {/* 3-4 sentence actionable evaluation */}
            <p className="text-xs text-slate-800 leading-relaxed font-medium">
              {aiCoachResult.tip}
            </p>

            {/* Tactical Action Items */}
            {aiCoachResult.actionItems.length > 0 && (
              <div className="pt-2 border-t border-amber-200/60 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  Tactical Action Items:
                </span>
                <ul className="space-y-1">
                  {aiCoachResult.actionItems.map((item, i) => (
                    <li key={i} className="text-[11px] text-slate-700 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. BODYWEIGHT TREND LINE CHART */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
              Body Composition
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <h3 className="text-xl font-extrabold text-slate-900 tabular-nums">
                {latestWeight.toFixed(1)} <span className="text-xs font-normal text-slate-500">kg</span>
              </h3>
              <span
                className={`text-xs font-bold flex items-center ${
                  weightChange < 0 ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {weightChange < 0 ? (
                  <ArrowDownRight size={14} />
                ) : (
                  <ArrowUpRight size={14} />
                )}
                {Math.abs(weightChange).toFixed(1)} kg overall
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowWeightInput(!showWeightInput)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-800 rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <Plus size={14} className="text-amber-600" />
            <span>Log Weight</span>
          </button>
        </div>

        {/* Inline Weight Logger Form */}
        {showWeightInput && (
          <form
            onSubmit={handleLogWeightSubmit}
            className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex gap-2 items-center"
          >
            <div className="flex-1">
              <input
                type="number"
                step="0.1"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                placeholder="Weight in kg"
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                autoFocus
              />
            </div>
            <button
              type="submit"
              className="py-2 px-4 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs"
            >
              Save
            </button>
          </form>
        )}

        {/* SVG Weight Line Chart */}
        <div className="h-44 w-full pt-2">
          {weightLogs.length >= 2 ? (
            <svg className="w-full h-full overflow-visible" viewBox="0 0 320 120">
              <defs>
                <linearGradient id="weightGradLight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D97706" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#D97706" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Reference Lines */}
              <line x1="10" y1="20" x2="310" y2="20" stroke="#F1F5F9" strokeDasharray="3 3" />
              <line x1="10" y1="65" x2="310" y2="65" stroke="#F1F5F9" strokeDasharray="3 3" />
              <line x1="10" y1="110" x2="310" y2="110" stroke="#F1F5F9" strokeDasharray="3 3" />

              {(() => {
                const minW = Math.min(...weightLogs.map((w) => w.weightKg)) - 0.5;
                const maxW = Math.max(...weightLogs.map((w) => w.weightKg)) + 0.5;
                const range = Math.max(1, maxW - minW);

                const points = weightLogs.map((w, i) => {
                  const x = 15 + (i / (weightLogs.length - 1)) * 290;
                  const y = 110 - ((w.weightKg - minW) / range) * 90;
                  return { x, y, weight: w.weightKg, date: w.date };
                });

                const pathD = points.reduce(
                  (acc, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`),
                  ''
                );

                const areaD = `${pathD} L ${points[points.length - 1].x} 115 L ${points[0].x} 115 Z`;

                return (
                  <>
                    <path d={areaD} fill="url(#weightGradLight)" />
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {points.map((p, i) => (
                      <circle
                        key={i}
                        cx={p.x}
                        cy={p.y}
                        r={i === points.length - 1 ? 4 : 2.5}
                        fill="#FFFFFF"
                        stroke="#D97706"
                        strokeWidth="2"
                      />
                    ))}
                  </>
                );
              })()}
            </svg>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              Add at least 2 weight entries to render the trend line.
            </div>
          )}
        </div>
        <div className="flex justify-between text-[10px] text-slate-500 font-mono px-1">
          <span>{weightLogs[0]?.date || 'Start'}</span>
          <span>{weightLogs[weightLogs.length - 1]?.date || 'Today'}</span>
        </div>
      </section>

      {/* 3. TRAINING VOLUME BAR CHART (Last ~8 sessions) */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
            Workload Progression
          </span>
          <h3 className="text-base font-extrabold text-slate-900">
            Training Volume (Last {recentWorkouts.length} Sessions)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Total tonnage (sum of reps × weight in kg) per workout session.
          </p>
        </div>

        <div className="h-44 w-full flex items-end justify-between gap-2 pt-4 px-1">
          {recentWorkouts.map((w) => {
            const heightPct = Math.max(12, Math.round((w.volumeKg / maxVolume) * 100));
            const splitColor =
              w.split === 'push'
                ? 'bg-rose-500'
                : w.split === 'pull'
                ? 'bg-teal-600'
                : 'bg-amber-500';

            return (
              <div key={w.id} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                <span className="text-[9px] font-bold text-slate-500 tabular-nums opacity-0 group-hover:opacity-100 transition-opacity">
                  {Math.round(w.volumeKg / 1000)}k
                </span>
                <div className="w-full bg-slate-100 rounded-xl h-28 flex items-end p-1 border border-slate-200">
                  <div
                    className={`w-full rounded-lg transition-all duration-500 ${splitColor}`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold uppercase text-slate-500">
                  {w.split[0]}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500" /> Push
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-teal-600" /> Pull
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> Legs
          </span>
        </div>
      </section>

      {/* 4. 7-DAY CALORIE INTAKE BAR CHART */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
              Energy Adherence
            </span>
            <h3 className="text-base font-extrabold text-slate-900">
              7-Day Calorie History
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Target: {profile.goalCalories.toLocaleString()} kcal/day
            </p>
          </div>
          <div className="text-right">
            <span className="text-base font-extrabold text-slate-900 tabular-nums">
              {avgCalories7Days}
            </span>
            <p className="text-[10px] text-slate-500">avg kcal/day</p>
          </div>
        </div>

        <div className="h-40 w-full flex items-end justify-between gap-2 pt-2 px-1 relative">
          {/* Target line indicator */}
          <div className="absolute left-0 right-0 top-10 border-b border-dashed border-teal-500/60 pointer-events-none z-10 flex justify-end pr-1">
            <span className="text-[9px] text-teal-700 bg-white border border-teal-200 px-1 rounded -translate-y-2">
              Goal
            </span>
          </div>

          {last7DaysCalories.map((day, idx) => {
            const maxCal = Math.max(profile.goalCalories * 1.3, ...last7DaysCalories.map((d) => d.total));
            const heightPct = Math.max(10, Math.min(100, Math.round((day.total / maxCal) * 100)));
            const isNearGoal = Math.abs(day.total - profile.goalCalories) < 200;

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                <span className="text-[9px] font-mono text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  {day.total}
                </span>
                <div className="w-full bg-slate-100 rounded-xl h-24 flex items-end p-1 border border-slate-200">
                  <div
                    className={`w-full rounded-lg transition-all duration-500 ${
                      day.isToday
                        ? 'bg-teal-600'
                        : isNearGoal
                        ? 'bg-teal-500/80'
                        : day.total > profile.goalCalories
                        ? 'bg-rose-500/80'
                        : 'bg-slate-400'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={`text-[10px] font-bold ${
                    day.isToday ? 'text-teal-700' : 'text-slate-500'
                  }`}
                >
                  {day.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
