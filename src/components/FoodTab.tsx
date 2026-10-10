import React, { useState, useRef } from 'react';
import {
  Camera,
  Upload,
  Sparkles,
  Edit3,
  Plus,
  Trash2,
  AlertCircle,
  Check,
  RefreshCw,
} from 'lucide-react';
import { FoodLog, FoodVisionResult } from '../types';
import { formatDate } from '../utils/starterData';

interface FoodTabProps {
  todayLogs: FoodLog[];
  onAddFoodLog: (log: FoodLog) => void;
  onDeleteFoodLog: (id: string) => void;
}

const PRESET_DISHES = [
  {
    name: 'Grilled Salmon with Quinoa & Asparagus',
    desc: '200g wild salmon fillet, 1 cup cooked quinoa, lemon butter sauce',
    calories: 620,
    protein_g: 46,
    carbs_g: 48,
    fat_g: 24,
  },
  {
    name: 'Steak with Sweet Potato Mash & Greens',
    desc: '250g sirloin steak, roasted sweet potato mash, steamed green beans',
    calories: 780,
    protein_g: 62,
    carbs_g: 54,
    fat_g: 32,
  },
  {
    name: 'Overnight Protein Oats with Berries & PB',
    desc: 'Rolled oats, whey isolate, almond milk, peanut butter, blueberries',
    calories: 510,
    protein_g: 42,
    carbs_g: 65,
    fat_g: 11,
  },
];

export const FoodTab: React.FC<FoodTabProps> = ({
  todayLogs,
  onAddFoodLog,
  onDeleteFoodLog,
}) => {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  // Review & Edit state for AI detected meal
  const [reviewResult, setReviewResult] = useState<FoodVisionResult | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCalories, setEditCalories] = useState<number>(0);
  const [editProtein, setEditProtein] = useState<number>(0);
  const [editCarbs, setEditCarbs] = useState<number>(0);
  const [editFat, setEditFat] = useState<number>(0);
  const [editTime, setEditTime] = useState('12:30');

  // Manual entry modal
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualCalories, setManualCalories] = useState<number>(450);
  const [manualProtein, setManualProtein] = useState<number>(35);
  const [manualCarbs, setManualCarbs] = useState<number>(45);
  const [manualFat, setManualFat] = useState<number>(12);
  const [manualTime, setManualTime] = useState('13:00');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAnalysisError(null);
    setAnalyzing(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setPhotoPreview(dataUrl);

      try {
        const response = await fetch('/api/food-vision', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: dataUrl,
            mimeType: file.type || 'image/jpeg',
          }),
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to analyze meal photo');
        }

        const data: FoodVisionResult = await response.json();
        setReviewResult(data);
        setEditName(data.name);
        setEditDescription(data.description);
        setEditCalories(data.calories);
        setEditProtein(data.protein_g);
        setEditCarbs(data.carbs_g);
        setEditFat(data.fat_g);
        setEditTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
      } catch (err: any) {
        console.error('Vision analysis error:', err);
        setAnalysisError(err?.message || 'Could not recognize meal. You can use manual entry below.');
      } finally {
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyPreset = (preset: typeof PRESET_DISHES[0]) => {
    setReviewResult({
      name: preset.name,
      description: preset.desc,
      calories: preset.calories,
      protein_g: preset.protein_g,
      carbs_g: preset.carbs_g,
      fat_g: preset.fat_g,
      confidence: 'high',
    });
    setPhotoPreview(null);
    setEditName(preset.name);
    setEditDescription(preset.desc);
    setEditCalories(preset.calories);
    setEditProtein(preset.protein_g);
    setEditCarbs(preset.carbs_g);
    setEditFat(preset.fat_g);
    setEditTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
  };

  const handleSaveReviewedMeal = () => {
    if (!editName) return;

    const newLog: FoodLog = {
      id: `food-${Date.now()}`,
      date: formatDate(new Date()),
      time: editTime,
      name: editName,
      description: editDescription,
      calories: Math.max(0, editCalories),
      protein_g: Math.max(0, editProtein),
      carbs_g: Math.max(0, editCarbs),
      fat_g: Math.max(0, editFat),
      photoUrl: photoPreview || undefined,
      confidence: reviewResult?.confidence || 'medium',
    };

    onAddFoodLog(newLog);
    setReviewResult(null);
    setPhotoPreview(null);
  };

  const handleSaveManualMeal = () => {
    if (!manualName) return;

    const newLog: FoodLog = {
      id: `food-manual-${Date.now()}`,
      date: formatDate(new Date()),
      time: manualTime,
      name: manualName,
      calories: Math.max(0, Number(manualCalories) || 0),
      protein_g: Math.max(0, Number(manualProtein) || 0),
      carbs_g: Math.max(0, Number(manualCarbs) || 0),
      fat_g: Math.max(0, Number(manualFat) || 0),
      confidence: 'high',
    };

    onAddFoodLog(newLog);
    setManualName('');
    setShowManualForm(false);
  };

  const totalCalories = todayLogs.reduce((s, m) => s + m.calories, 0);
  const totalProtein = todayLogs.reduce((s, m) => s + m.protein_g, 0);
  const totalCarbs = todayLogs.reduce((s, m) => s + m.carbs_g, 0);
  const totalFat = todayLogs.reduce((s, m) => s + m.fat_g, 0);

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-150">
      {/* 1. Header & Daily Rollup Card */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
              Nutrition & Macro Tracker
            </span>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight mt-0.5 font-sans">
              AI Food Recognition
            </h2>
          </div>
          <button
            onClick={() => setShowManualForm(!showManualForm)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-800 rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <Edit3 size={13} className="text-teal-700" />
            <span>Manual Entry</span>
          </button>
        </div>

        {/* Daily Macros Rollup */}
        <div className="grid grid-cols-4 gap-2 pt-3 border-t border-slate-100 text-center">
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Calories</span>
            <p className="text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">{totalCalories}</p>
          </div>
          <div className="bg-teal-50/70 p-2.5 rounded-xl border border-teal-100">
            <span className="text-[10px] font-bold text-teal-700 uppercase">Protein</span>
            <p className="text-sm font-extrabold text-teal-800 tabular-nums mt-0.5">{totalProtein}g</p>
          </div>
          <div className="bg-amber-50/70 p-2.5 rounded-xl border border-amber-100">
            <span className="text-[10px] font-bold text-amber-700 uppercase">Carbs</span>
            <p className="text-sm font-extrabold text-amber-800 tabular-nums mt-0.5">{totalCarbs}g</p>
          </div>
          <div className="bg-rose-50/70 p-2.5 rounded-xl border border-rose-100">
            <span className="text-[10px] font-bold text-rose-700 uppercase">Fat</span>
            <p className="text-sm font-extrabold text-rose-800 tabular-nums mt-0.5">{totalFat}g</p>
          </div>
        </div>
      </section>

      {/* 2. Photo Capture Triggers */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        {/* Hidden File Inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="text-center">
          <div className="w-14 h-14 rounded-3xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600 mx-auto mb-3 shadow-inner">
            <Camera size={26} />
          </div>
          <h3 className="text-base font-bold text-slate-900">Snap a Meal Photo</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
            Gemini Vision analyzes components, portion sizes, and returns an editable nutritional breakdown.
          </p>
        </div>

        {/* Dual Camera / Upload Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => cameraInputRef.current?.click()}
            disabled={analyzing}
            className="py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold rounded-2xl flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all disabled:opacity-50"
          >
            <Camera size={16} />
            <span>Open Camera</span>
          </button>
          <button
            onClick={() => galleryInputRef.current?.click()}
            disabled={analyzing}
            className="py-3 px-4 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
          >
            <Upload size={16} className="text-teal-600" />
            <span>Upload Photo</span>
          </button>
        </div>

        {/* Analyzing Spinner */}
        {analyzing && (
          <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center gap-3 animate-pulse">
            <RefreshCw size={18} className="text-teal-600 animate-spin" />
            <div className="text-xs">
              <span className="font-bold text-slate-900">Analyzing meal with Gemini Vision...</span>
              <p className="text-[11px] text-slate-500">Estimating ingredients & macronutrients</p>
            </div>
          </div>
        )}

        {/* Analysis Error notice */}
        {analysisError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-600" />
            <div>
              <span className="font-bold">Recognition Notice: </span>
              {analysisError}
            </div>
          </div>
        )}

        {/* Presets */}
        <div className="pt-3 border-t border-slate-100">
          <span className="text-[11px] font-semibold text-slate-500 block mb-2">
            Or test with sample meal presets:
          </span>
          <div className="space-y-1.5">
            {PRESET_DISHES.map((preset) => (
              <button
                key={preset.name}
                onClick={() => handleApplyPreset(preset)}
                className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-xs transition-colors"
              >
                <div className="truncate pr-2">
                  <span className="font-bold text-slate-900">{preset.name}</span>
                  <span className="text-[10px] text-slate-500 ml-2 tabular-nums">
                    {preset.calories} kcal · {preset.protein_g}g P
                  </span>
                </div>
                <Plus size={14} className="text-teal-600 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. EDITABLE REVIEW CARD */}
      {reviewResult && (
        <section className="bg-white border-2 border-teal-500 rounded-3xl p-5 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-teal-600" />
              <div>
                <h3 className="text-base font-bold text-slate-900">Review & Verify Meal</h3>
                <p className="text-[11px] text-slate-500">
                  AI estimates are approximate. Adjust values before saving to your log.
                </p>
              </div>
            </div>

            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                reviewResult.confidence === 'high'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : reviewResult.confidence === 'low'
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-blue-50 border-blue-300 text-blue-800'
              }`}
            >
              {reviewResult.confidence} confidence
            </span>
          </div>

          {photoPreview && (
            <div className="relative h-44 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={photoPreview}
                alt="Meal preview"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Dish Name
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Description & Portions
              </label>
              <input
                type="text"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-600 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                  Calories
                </label>
                <input
                  type="number"
                  value={editCalories}
                  onChange={(e) => setEditCalories(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 text-center"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-teal-700 uppercase mb-1">
                  Protein (g)
                </label>
                <input
                  type="number"
                  value={editProtein}
                  onChange={(e) => setEditProtein(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-teal-800 text-center"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-amber-700 uppercase mb-1">
                  Carbs (g)
                </label>
                <input
                  type="number"
                  value={editCarbs}
                  onChange={(e) => setEditCarbs(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-amber-800 text-center"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-rose-700 uppercase mb-1">
                  Fat (g)
                </label>
                <input
                  type="number"
                  value={editFat}
                  onChange={(e) => setEditFat(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-rose-800 text-center"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={() => {
                setReviewResult(null);
                setPhotoPreview(null);
              }}
              className="flex-1 py-3 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 border border-slate-200 rounded-xl transition-colors"
            >
              Discard
            </button>
            <button
              onClick={handleSaveReviewedMeal}
              className="flex-1 py-3 text-xs font-extrabold text-white bg-teal-600 hover:bg-teal-700 rounded-xl flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
            >
              <Check size={16} />
              <span>Confirm & Save Log</span>
            </button>
          </div>
        </section>
      )}

      {/* 4. Manual Entry Form Drawer */}
      {showManualForm && (
        <section className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Manual Meal Entry</h3>
            <button
              onClick={() => setShowManualForm(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              Cancel
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Meal / Food Name
              </label>
              <input
                type="text"
                placeholder="e.g. Chicken Rice Bowl"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                  Calories
                </label>
                <input
                  type="number"
                  value={manualCalories}
                  onChange={(e) => setManualCalories(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-bold text-slate-900 text-center"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-teal-700 uppercase mb-1">
                  Protein (g)
                </label>
                <input
                  type="number"
                  value={manualProtein}
                  onChange={(e) => setManualProtein(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-bold text-teal-800 text-center"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-amber-700 uppercase mb-1">
                  Carbs (g)
                </label>
                <input
                  type="number"
                  value={manualCarbs}
                  onChange={(e) => setManualCarbs(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-bold text-amber-800 text-center"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-rose-700 uppercase mb-1">
                  Fat (g)
                </label>
                <input
                  type="number"
                  value={manualFat}
                  onChange={(e) => setManualFat(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-bold text-rose-800 text-center"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSaveManualMeal}
            className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold rounded-xl transition-all shadow-sm"
          >
            Save Meal
          </button>
        </section>
      )}

      {/* 5. Today's Meals Timeline */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider px-1">
          Today&apos;s Logged Entries ({todayLogs.length})
        </h3>

        {todayLogs.length === 0 ? (
          <div className="p-6 text-center bg-white border border-slate-200 rounded-3xl text-xs text-slate-500">
            No meals recorded yet today. Snap a photo or add manual macros above.
          </div>
        ) : (
          <div className="space-y-2">
            {todayLogs.map((log) => (
              <div
                key={log.id}
                className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-xs font-bold text-teal-700 shrink-0">
                    {log.time}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 truncate">{log.name}</h4>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                      <span className="text-teal-700 font-semibold">{log.protein_g}g P</span>
                      <span>·</span>
                      <span className="text-amber-700 font-semibold">{log.carbs_g}g C</span>
                      <span>·</span>
                      <span className="text-rose-700 font-semibold">{log.fat_g}g F</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 ml-2">
                  <span className="text-sm font-black text-slate-900 tabular-nums">
                    {log.calories} <span className="text-[10px] text-slate-500 font-normal">kcal</span>
                  </span>
                  <button
                    onClick={() => onDeleteFoodLog(log.id)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-slate-100"
                  >
                    <Trash2 size={14} />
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
