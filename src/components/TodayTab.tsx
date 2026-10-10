import React from 'react';
import { Camera, Dumbbell, Trash2, ArrowRight } from 'lucide-react';
import { FoodLog, SplitType, UserProfile, WorkoutLog } from '../types';
import { PlateRing } from './PlateRing';
import { GOAL_CONFIG } from '../utils/calculations';

interface TodayTabProps {
  profile: UserProfile;
  todayFoodLogs: FoodLog[];
  todayWorkout?: WorkoutLog;
  nextSplit: SplitType;
  onNavigateTab: (tab: 'today' | 'train' | 'food' | 'progress') => void;
  onDeleteFoodLog: (id: string) => void;
  onOpenSnapModal: () => void;
}

export const TodayTab: React.FC<TodayTabProps> = ({
  profile,
  todayFoodLogs,
  todayWorkout,
  nextSplit,
  onNavigateTab,
  onDeleteFoodLog,
  onOpenSnapModal,
}) => {
  // Compute daily totals
  const totalCalories = todayFoodLogs.reduce((sum, f) => sum + (f.calories || 0), 0);
  const totalProtein = todayFoodLogs.reduce((sum, f) => sum + (f.protein_g || 0), 0);
  const totalCarbs = todayFoodLogs.reduce((sum, f) => sum + (f.carbs_g || 0), 0);
  const totalFat = todayFoodLogs.reduce((sum, f) => sum + (f.fat_g || 0), 0);

  const proteinPct = Math.min(100, Math.round((totalProtein / (profile.goalProtein || 1)) * 100));
  const carbsPct = Math.min(100, Math.round((totalCarbs / (profile.goalCarbs || 1)) * 100));
  const fatPct = Math.min(100, Math.round((totalFat / (profile.goalFat || 1)) * 100));

  const goalInfo = GOAL_CONFIG[profile.goal];

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-150">
      {/* 1. Daily Hero Plate Progress Ring Card */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center">
        <div className="w-full flex items-center justify-between text-xs text-slate-500 mb-4">
          <span className="font-semibold uppercase tracking-wider text-[11px]">Daily Energy Intake</span>
          <span className="font-medium text-slate-900">Target: {profile.goalCalories.toLocaleString()} kcal</span>
        </div>

        {/* Circular Plate Ring Motif */}
        <PlateRing consumed={totalCalories} goal={profile.goalCalories} size={230} />

        {/* Macro Progress Bars */}
        <div className="w-full grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-100">
          {/* Protein */}
          <div className="bg-teal-50/60 p-3 rounded-2xl border border-teal-100 text-left">
            <div className="flex items-center justify-between text-[11px] font-bold text-teal-700 mb-1">
              <span>PROTEIN</span>
              <span className="tabular-nums">{proteinPct}%</span>
            </div>
            <div className="h-1.5 w-full bg-teal-100 rounded-full overflow-hidden mb-1.5">
              <div
                className="h-full bg-teal-600 rounded-full transition-all duration-500"
                style={{ width: `${proteinPct}%` }}
              />
            </div>
            <div className="text-xs font-extrabold text-slate-900 tabular-nums">
              {totalProtein}g <span className="text-[10px] text-slate-500 font-normal">/ {profile.goalProtein}g</span>
            </div>
          </div>

          {/* Carbs */}
          <div className="bg-amber-50/60 p-3 rounded-2xl border border-amber-100 text-left">
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-700 mb-1">
              <span>CARBS</span>
              <span className="tabular-nums">{carbsPct}%</span>
            </div>
            <div className="h-1.5 w-full bg-amber-100 rounded-full overflow-hidden mb-1.5">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-500"
                style={{ width: `${carbsPct}%` }}
              />
            </div>
            <div className="text-xs font-extrabold text-slate-900 tabular-nums">
              {totalCarbs}g <span className="text-[10px] text-slate-500 font-normal">/ {profile.goalCarbs}g</span>
            </div>
          </div>

          {/* Fat */}
          <div className="bg-rose-50/60 p-3 rounded-2xl border border-rose-100 text-left">
            <div className="flex items-center justify-between text-[11px] font-bold text-rose-700 mb-1">
              <span>FAT</span>
              <span className="tabular-nums">{fatPct}%</span>
            </div>
            <div className="h-1.5 w-full bg-rose-100 rounded-full overflow-hidden mb-1.5">
              <div
                className="h-full bg-rose-500 rounded-full transition-all duration-500"
                style={{ width: `${fatPct}%` }}
              />
            </div>
            <div className="text-xs font-extrabold text-slate-900 tabular-nums">
              {totalFat}g <span className="text-[10px] text-slate-500 font-normal">/ {profile.goalFat}g</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Today's Workout Status Banner */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
              <Dumbbell size={20} />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                {todayWorkout ? 'Session Complete' : 'Upcoming Session'}
              </span>
              <h3 className="text-base font-bold text-slate-900 leading-tight">
                {todayWorkout ? todayWorkout.title : `${nextSplit.toUpperCase()} DAY ROTATION`}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {todayWorkout
                  ? `${todayWorkout.exercises.length} exercises · ${todayWorkout.volumeKg.toLocaleString()} kg total volume`
                  : goalInfo.coachingNote}
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('train')}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 border border-slate-200 flex items-center gap-1.5 transition-colors shrink-0"
          >
            {todayWorkout ? 'View' : 'Start'}
            <ArrowRight size={14} className="text-rose-600" />
          </button>
        </div>
      </section>

      {/* 3. Today's Logged Meals */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Today&apos;s Nutrition
            </h3>
            <p className="text-xs text-slate-500">
              {todayFoodLogs.length} meal{todayFoodLogs.length === 1 ? '' : 's'} logged today
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenSnapModal}
              className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
            >
              <Camera size={14} />
              <span>Snap Meal</span>
            </button>
          </div>
        </div>

        {todayFoodLogs.length === 0 ? (
          <div className="p-8 text-center bg-white border border-slate-200 rounded-3xl">
            <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mx-auto mb-3">
              <Camera size={20} />
            </div>
            <p className="text-sm font-semibold text-slate-800">No meals logged yet today</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              Snap a food photo or enter manual macros to start tracking toward your daily goal.
            </p>
            <button
              onClick={onOpenSnapModal}
              className="mt-4 px-4 py-2 bg-teal-600 text-white text-xs font-bold rounded-xl inline-flex items-center gap-2"
            >
              <Camera size={14} />
              <span>Snap Meal Photo</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {todayFoodLogs.map((meal) => (
              <div
                key={meal.id}
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-3.5 flex items-center justify-between transition-colors shadow-sm"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-xs font-bold text-teal-700 shrink-0">
                    {meal.time || '12:00'}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {meal.name}
                    </h4>
                    {meal.description && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {meal.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
                      <span className="text-teal-700 font-semibold">{meal.protein_g}g P</span>
                      <span>·</span>
                      <span className="text-amber-700 font-semibold">{meal.carbs_g}g C</span>
                      <span>·</span>
                      <span className="text-rose-700 font-semibold">{meal.fat_g}g F</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 ml-3">
                  <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                    {meal.calories} <span className="text-[10px] text-slate-500 font-normal">kcal</span>
                  </span>
                  <button
                    onClick={() => onDeleteFoodLog(meal.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition-colors"
                    title="Delete meal"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
