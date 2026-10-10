import React, { useState, useEffect } from 'react';
import { X, Check, AlertCircle, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { ActivityLevel, FitnessGoal, Sex, UserProfile } from '../types';
import {
  ACTIVITY_LABELS,
  ACTIVITY_MULTIPLIERS,
  calculateBMI,
  calculateTargets,
  GOAL_CONFIG,
} from '../utils/calculations';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
}) => {
  const [age, setAge] = useState(profile.age);
  const [sex, setSex] = useState<Sex>(profile.sex);
  const [heightCm, setHeightCm] = useState(profile.heightCm);
  const [weightKg, setWeightKg] = useState(profile.weightKg);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile.activityLevel);
  const [goal, setGoal] = useState<FitnessGoal>(profile.goal);

  // Custom macro overrides
  const [customCalories, setCustomCalories] = useState(profile.goalCalories);
  const [customProtein, setCustomProtein] = useState(profile.goalProtein);
  const [customCarbs, setCustomCarbs] = useState(profile.goalCarbs);
  const [customFat, setCustomFat] = useState(profile.goalFat);
  const [showOverrides, setShowOverrides] = useState(false);

  useEffect(() => {
    const calculated = calculateTargets(age, sex, heightCm, weightKg, activityLevel, goal);
    setCustomCalories(calculated.goalCalories);
    setCustomProtein(calculated.goalProtein);
    setCustomCarbs(calculated.goalCarbs);
    setCustomFat(calculated.goalFat);
  }, [age, sex, heightCm, weightKg, activityLevel, goal]);

  if (!isOpen) return null;

  const currentBmi = calculateBMI(heightCm, weightKg);
  const calculatedLive = calculateTargets(age, sex, heightCm, weightKg, activityLevel, goal);

  const handleSave = () => {
    const updated: UserProfile = {
      age: Math.max(12, Math.min(100, Number(age) || 25)),
      sex,
      heightCm: Math.max(100, Math.min(250, Number(heightCm) || 175)),
      weightKg: Math.max(30, Math.min(300, Number(weightKg) || 75)),
      activityLevel,
      goal,
      goalCalories: Math.max(800, Number(customCalories) || calculatedLive.goalCalories),
      goalProtein: Math.max(20, Number(customProtein) || calculatedLive.goalProtein),
      goalCarbs: Math.max(20, Number(customCarbs) || calculatedLive.goalCarbs),
      goalFat: Math.max(10, Number(customFat) || calculatedLive.goalFat),
      onboarded: true,
    };
    onSaveProfile(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-[500px] max-h-[92vh] overflow-y-auto bg-white border border-slate-200 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col">
        {/* Grab Handle */}
        <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto my-3 shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 pb-3 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Metabolic Calibration
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Mifflin-St Jeor BMR & Macro Calculator
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Biometrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Biological Sex
              </label>
              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setSex('male')}
                  className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                    sex === 'male'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setSex('female')}
                  className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                    sex === 'female'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Age (years)
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                min={14}
                max={99}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Height (cm)
              </label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                min={100}
                max={240}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                min={35}
                max={250}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Activity Level */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Activity Level (TDEE Factor)
            </label>
            <div className="space-y-1.5">
              {(Object.keys(ACTIVITY_MULTIPLIERS) as ActivityLevel[]).map((lvl) => {
                const info = ACTIVITY_LABELS[lvl];
                const mult = ACTIVITY_MULTIPLIERS[lvl];
                const isSelected = activityLevel === lvl;

                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setActivityLevel(lvl)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-teal-50/70 border-teal-500 shadow-xs'
                        : 'bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold ${isSelected ? 'text-teal-800' : 'text-slate-900'}`}>
                          {info.label}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          (x{mult})
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{info.desc}</p>
                    </div>
                    {isSelected && <Check size={16} className="text-teal-600 shrink-0 ml-2" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fitness Goal */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Physique Goal
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(GOAL_CONFIG) as FitnessGoal[]).map((g) => {
                const cfg = GOAL_CONFIG[g];
                const isSelected = goal === g;

                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGoal(g)}
                    className={`p-3 text-left rounded-xl border transition-all ${
                      isSelected
                        ? g === 'greek_god'
                          ? 'bg-amber-50/80 border-amber-400'
                          : 'bg-rose-50/80 border-rose-400'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold leading-tight ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>
                        {cfg.label}
                      </span>
                      {g === 'greek_god' && (
                        <Sparkles size={13} className="text-amber-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 leading-snug line-clamp-2">
                      {cfg.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Metabolic Live Summary Card */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Mifflin-St Jeor BMR: <strong className="text-slate-900">{calculatedLive.bmr} kcal</strong></span>
              <span>TDEE: <strong className="text-slate-900">{calculatedLive.tdee} kcal</strong></span>
            </div>

            {/* Calculated Targets Strip */}
            <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-200 text-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500">Calories</span>
                <p className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {customCalories}
                </p>
                <span className="text-[10px] text-slate-500">kcal/day</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-teal-700">Protein</span>
                <p className="text-base font-extrabold text-teal-700 tabular-nums mt-0.5">
                  {customProtein}g
                </p>
                <span className="text-[10px] text-slate-500">
                  {(customProtein / (weightKg || 1)).toFixed(1)}g/kg
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-700">Carbs</span>
                <p className="text-base font-extrabold text-amber-700 tabular-nums mt-0.5">
                  {customCarbs}g
                </p>
                <span className="text-[10px] text-slate-500">energy</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-rose-700">Fat</span>
                <p className="text-base font-extrabold text-rose-700 tabular-nums mt-0.5">
                  {customFat}g
                </p>
                <span className="text-[10px] text-slate-500">~25%</span>
              </div>
            </div>

            {/* BMI Screening indicator */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
              <span className="text-slate-600">Calculated Body Mass Index (BMI):</span>
              <span className="font-bold tabular-nums">
                {currentBmi.bmi} · <span className={currentBmi.color.replace('text-emerald-400', 'text-emerald-600').replace('text-amber-400', 'text-amber-600').replace('text-rose-400', 'text-rose-600')}>{currentBmi.category}</span>
              </span>
            </div>
          </div>

          {/* Toggle Custom Target Overrides */}
          <div>
            <button
              type="button"
              onClick={() => setShowOverrides(!showOverrides)}
              className="flex items-center justify-between w-full text-xs font-semibold text-slate-600 hover:text-slate-900 py-1 transition-colors"
            >
              <span>Fine-Tune / Override Target Numbers</span>
              {showOverrides ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {showOverrides && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 pt-2 border-t border-slate-200">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Calories</label>
                  <input
                    type="number"
                    value={customCalories}
                    onChange={(e) => setCustomCalories(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-teal-700 uppercase mb-1">Protein (g)</label>
                  <input
                    type="number"
                    value={customProtein}
                    onChange={(e) => setCustomProtein(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-teal-700"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-amber-700 uppercase mb-1">Carbs (g)</label>
                  <input
                    type="number"
                    value={customCarbs}
                    onChange={(e) => setCustomCarbs(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-amber-700"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-rose-700 uppercase mb-1">Fat (g)</label>
                  <input
                    type="number"
                    value={customFat}
                    onChange={(e) => setCustomFat(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-rose-700"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Medical Disclaimer Callout */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-[11px] leading-relaxed">
            <AlertCircle size={15} className="shrink-0 text-slate-400 mt-0.5" />
            <p>
              <strong>Disclaimer:</strong> BMI and Mifflin-St Jeor metabolic equations are general fitness screening formulas, not comprehensive clinical advice. Trainees with high lean muscle mass may yield higher BMI ratings.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-xl transition-colors shadow-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-3 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-all shadow-md active:scale-[0.98]"
          >
            Save Targets
          </button>
        </div>
      </div>
    </div>
  );
};
