import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Plus,
  Trash2,
  Check,
  Sparkles,
  History,
  Trophy,
} from 'lucide-react';
import { SplitType, UserProfile, WorkoutExercise, WorkoutLog } from '../types';
import { buildWorkoutSession, EXERCISE_LIBRARY, getNextSplit } from '../utils/pplLibrary';
import { computeWorkoutVolume, GOAL_CONFIG } from '../utils/calculations';

interface TrainTabProps {
  profile: UserProfile;
  workoutHistory: WorkoutLog[];
  onSaveWorkout: (workout: WorkoutLog) => void;
}

export const TrainTab: React.FC<TrainTabProps> = ({
  profile,
  workoutHistory,
  onSaveWorkout,
}) => {
  // Determine suggested split based on the last logged workout
  const lastWorkout = workoutHistory[0];
  const suggestedSplit = getNextSplit(lastWorkout?.split);

  const [activeSplit, setActiveSplit] = useState<SplitType>(suggestedSplit);
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [sessionNotes, setSessionNotes] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false);

  // Progressive advice state per exercise name
  const [aiAdviceMap, setAiAdviceMap] = useState<Record<string, { text: string; loading: boolean }>>({});

  // Initialize exercises whenever activeSplit changes
  useEffect(() => {
    const isGreekGod = profile.goal === 'greek_god';
    setExercises(buildWorkoutSession(activeSplit, isGreekGod));
  }, [activeSplit, profile.goal]);

  const currentVolume = computeWorkoutVolume(exercises);
  const goalInfo = GOAL_CONFIG[profile.goal];

  // Set management
  const handleAddSet = (exerciseId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const lastSet = ex.sets[ex.sets.length - 1] || { reps: 8, weightKg: 50 };
        return {
          ...ex,
          sets: [...ex.sets, { reps: lastSet.reps, weightKg: lastSet.weightKg, completed: false }],
        };
      })
    );
  };

  const handleRemoveSet = (exerciseId: string, setIndex: number) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.filter((_, idx) => idx !== setIndex),
        };
      })
    );
  };

  const handleUpdateSet = (
    exerciseId: string,
    setIndex: number,
    field: 'reps' | 'weightKg',
    value: number
  ) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const newSets = [...ex.sets];
        newSets[setIndex] = {
          ...newSets[setIndex],
          [field]: Math.max(0, value),
        };
        return { ...ex, sets: newSets };
      })
    );
  };

  const handleToggleComplete = (exerciseId: string, setIndex: number) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const newSets = [...ex.sets];
        newSets[setIndex] = {
          ...newSets[setIndex],
          completed: !newSets[setIndex].completed,
        };
        return { ...ex, sets: newSets };
      })
    );
  };

  const handleRemoveExercise = (exerciseId: string) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== exerciseId));
  };

  const handleAddExerciseFromLibrary = (name: string, category: 'push' | 'pull' | 'legs' | 'accessory', defaultWeightKg: number) => {
    const newEx: WorkoutExercise = {
      id: `ex-custom-${Date.now()}`,
      name,
      category,
      sets: [
        { reps: 10, weightKg: defaultWeightKg, completed: false },
        { reps: 10, weightKg: defaultWeightKg, completed: false },
        { reps: 10, weightKg: defaultWeightKg, completed: false },
      ],
    };
    setExercises((prev) => [...prev, newEx]);
    setShowAddExerciseModal(false);
  };

  // AI Progressive Overload Advisor call
  const handleRequestAiOverload = async (exerciseName: string) => {
    let previousSets: Array<{ reps: number; weightKg: number }> = [];
    for (const w of workoutHistory) {
      const match = w.exercises.find((e) => e.name.toLowerCase() === exerciseName.toLowerCase());
      if (match && match.sets.length > 0) {
        previousSets = match.sets;
        break;
      }
    }

    setAiAdviceMap((prev) => ({
      ...prev,
      [exerciseName]: { text: '', loading: true },
    }));

    try {
      const response = await fetch('/api/workout-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exerciseName,
          previousSets,
          goal: profile.goal,
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch advice');
      const data = await response.json();

      setAiAdviceMap((prev) => ({
        ...prev,
        [exerciseName]: {
          text: data.recommendation || `Target ${data.suggestedWeightKg || 'higher'}kg for ${data.targetReps || '8-10'} reps.`,
          loading: false,
        },
      }));
    } catch {
      const prevTopSet = previousSets[0] || { weightKg: 60, reps: 8 };
      const nextWeight = prevTopSet.weightKg > 0 ? prevTopSet.weightKg + 2.5 : 10;
      setAiAdviceMap((prev) => ({
        ...prev,
        [exerciseName]: {
          text: `Progressive benchmark: Aim for ${nextWeight}kg for ${prevTopSet.reps} reps with a 2-second eccentric phase.`,
          loading: false,
        },
      }));
    }
  };

  const handleFinishWorkout = () => {
    if (exercises.length === 0) return;

    const newWorkout: WorkoutLog = {
      id: `w-${Date.now()}`,
      date: new Date().toISOString(),
      title: `${activeSplit.toUpperCase()} Session (${profile.goal === 'greek_god' ? 'V-Taper Specialized' : 'Strength'})`,
      split: activeSplit,
      exercises,
      volumeKg: currentVolume,
      notes: sessionNotes || undefined,
    };

    onSaveWorkout(newWorkout);
    alert(`Workout saved! Total volume logged: ${currentVolume.toLocaleString()} kg.`);
  };

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-150">
      {/* 1. Split Selector & Rotation Header */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                PPL Split Rotation
              </span>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                Auto-Rotates
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight mt-0.5 font-sans">
              {activeSplit} Day
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 transition-colors"
              title="Workout History"
            >
              <History size={16} />
            </button>
          </div>
        </div>

        {/* Split Switcher Tabs */}
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          {(['push', 'pull', 'legs'] as SplitType[]).map((split) => {
            const isSelected = activeSplit === split;
            const isSuggested = suggestedSplit === split;

            return (
              <button
                key={split}
                onClick={() => setActiveSplit(split)}
                className={`py-2 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 ${
                  isSelected
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{split}</span>
                {isSuggested && !isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" title="Suggested next" />
                )}
              </button>
            );
          })}
        </div>

        {/* Goal Coaching Note */}
        <div className="bg-amber-50/80 border border-amber-200 p-3 rounded-2xl flex items-start gap-2.5">
          <Sparkles size={15} className="text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold text-amber-900">Coaching Focus: </span>
            <span className="text-amber-800">{goalInfo.coachingNote}</span>
          </div>
        </div>

        {/* Live Volume Counter */}
        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
          <span className="text-slate-500">Session Tonnage Volume:</span>
          <span className="font-black text-slate-900 text-base tabular-nums">
            {currentVolume.toLocaleString()}{' '}
            <span className="text-xs text-slate-500 font-normal">kg</span>
          </span>
        </div>
      </section>

      {/* 2. Previous Workout History Collapsible */}
      {showHistory && (
        <section className="bg-white border border-slate-200 rounded-3xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Recent Workout Sessions ({workoutHistory.length})
            </h3>
            <button
              onClick={() => setShowHistory(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              Close
            </button>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {workoutHistory.map((w) => (
              <div
                key={w.id}
                className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs flex items-center justify-between"
              >
                <div>
                  <h4 className="font-bold text-slate-900">{w.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {new Date(w.date).toLocaleDateString()} · {w.exercises.length} exercises
                  </p>
                </div>
                <span className="font-extrabold text-rose-600 tabular-nums">
                  {w.volumeKg.toLocaleString()} kg
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Exercise Cards with Sets Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Exercises ({exercises.length})
          </h3>
          <button
            onClick={() => setShowAddExerciseModal(true)}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-xs font-bold text-slate-900 border border-slate-200 rounded-xl flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Plus size={14} className="text-rose-600" />
            <span>Add Exercise</span>
          </button>
        </div>

        {exercises.map((exercise) => {
          const isAccessory = exercise.category === 'accessory';
          const aiAdvice = aiAdviceMap[exercise.name];

          return (
            <div
              key={exercise.id}
              className={`bg-white border rounded-3xl p-4 sm:p-5 shadow-sm space-y-3 transition-colors ${
                isAccessory ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200'
              }`}
            >
              {/* Exercise Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-slate-900">
                      {exercise.name}
                    </h4>
                    {isAccessory && (
                      <span className="text-[9px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded border border-amber-300">
                        Greek God Focus
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {exercise.sets.length} working sets
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleRequestAiOverload(exercise.name)}
                    disabled={aiAdvice?.loading}
                    className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg text-[11px] font-bold text-amber-800 flex items-center gap-1 transition-colors"
                    title="Get AI Progressive Overload Target"
                  >
                    <Sparkles size={12} className={aiAdvice?.loading ? 'animate-spin' : ''} />
                    <span>{aiAdvice?.loading ? 'Analyzing...' : 'AI Cue'}</span>
                  </button>
                  <button
                    onClick={() => handleRemoveExercise(exercise.id)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-slate-100"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* AI Coaching Callout if triggered */}
              {aiAdvice?.text && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                  <Sparkles size={14} className="text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-snug">{aiAdvice.text}</p>
                </div>
              )}

              {/* Sets Table */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-12 text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 mb-1">
                  <span className="col-span-2">Set</span>
                  <span className="col-span-4">Weight (kg)</span>
                  <span className="col-span-4">Reps</span>
                  <span className="col-span-2 text-center">Done</span>
                </div>

                {exercise.sets.map((set, setIndex) => (
                  <div
                    key={setIndex}
                    className={`grid grid-cols-12 items-center gap-2 p-1.5 rounded-xl border transition-colors ${
                      set.completed
                        ? 'bg-emerald-50/80 border-emerald-200'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <span className="col-span-2 text-xs font-bold text-slate-600 pl-2">
                      #{setIndex + 1}
                    </span>

                    {/* Weight Input */}
                    <div className="col-span-4">
                      <input
                        type="number"
                        step="0.5"
                        value={set.weightKg}
                        onChange={(e) =>
                          handleUpdateSet(exercise.id, setIndex, 'weightKg', Number(e.target.value))
                        }
                        className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-900 tabular-nums text-center focus:outline-none focus:border-rose-500"
                      />
                    </div>

                    {/* Reps Input */}
                    <div className="col-span-4">
                      <input
                        type="number"
                        value={set.reps}
                        onChange={(e) =>
                          handleUpdateSet(exercise.id, setIndex, 'reps', Number(e.target.value))
                        }
                        className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-900 tabular-nums text-center focus:outline-none focus:border-rose-500"
                      />
                    </div>

                    {/* Completion Checkbox */}
                    <div className="col-span-2 flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggleComplete(exercise.id, setIndex)}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                          set.completed
                            ? 'bg-emerald-600 text-white font-bold'
                            : 'border border-slate-300 text-slate-400 hover:border-slate-500 bg-white'
                        }`}
                      >
                        <Check size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Set Button */}
              <button
                type="button"
                onClick={() => handleAddSet(exercise.id)}
                className="w-full py-1.5 text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl flex items-center justify-center gap-1 transition-colors"
              >
                <Plus size={12} />
                <span>Add Set</span>
              </button>
            </div>
          );
        })}
      </section>

      {/* 4. Complete Workout Bar */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 space-y-3 shadow-sm">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Workout Session Notes (optional)
          </label>
          <input
            type="text"
            placeholder="e.g., Strong bench press, added weight on lateral raises..."
            value={sessionNotes}
            onChange={(e) => setSessionNotes(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-rose-500"
          />
        </div>

        <button
          onClick={handleFinishWorkout}
          className="w-full py-3.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-extrabold rounded-2xl flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all"
        >
          <Trophy size={16} />
          <span>Save Completed Workout ({currentVolume.toLocaleString()} kg)</span>
        </button>
      </section>

      {/* 5. Add Exercise Catalog Modal */}
      {showAddExerciseModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-[480px] max-h-[85vh] bg-white border border-slate-200 rounded-t-3xl sm:rounded-3xl p-6 overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">Exercise Library</h3>
              <button
                onClick={() => setShowAddExerciseModal(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-2">
              {EXERCISE_LIBRARY[activeSplit].map((item) => (
                <button
                  key={item.name}
                  onClick={() =>
                    handleAddExerciseFromLibrary(item.name, item.category, item.defaultWeightKg)
                  }
                  className="w-full text-left p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between transition-colors"
                >
                  <div>
                    <h5 className="text-sm font-bold text-slate-900">{item.name}</h5>
                    <p className="text-xs text-slate-500">{item.targetMuscle}</p>
                  </div>
                  <Plus size={16} className="text-rose-600" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
