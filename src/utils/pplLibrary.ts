import { SplitType, WorkoutExercise } from '../types';

export interface ExerciseTemplate {
  name: string;
  category: 'push' | 'pull' | 'legs' | 'accessory';
  targetMuscle: string;
  defaultSets: number;
  defaultReps: number;
  defaultWeightKg: number;
}

export const EXERCISE_LIBRARY: Record<SplitType, ExerciseTemplate[]> = {
  push: [
    { name: 'Barbell Bench Press', category: 'push', targetMuscle: 'Chest & Triceps', defaultSets: 4, defaultReps: 8, defaultWeightKg: 80 },
    { name: 'Incline Dumbbell Press', category: 'push', targetMuscle: 'Upper Chest', defaultSets: 3, defaultReps: 10, defaultWeightKg: 28 },
    { name: 'Standing Overhead Press', category: 'push', targetMuscle: 'Front Deltoids', defaultSets: 3, defaultReps: 8, defaultWeightKg: 50 },
    { name: 'Cable Tricep Pushdown', category: 'push', targetMuscle: 'Triceps Lateral Head', defaultSets: 3, defaultReps: 12, defaultWeightKg: 35 },
    { name: 'Dumbbell Lateral Raise', category: 'push', targetMuscle: 'Side Deltoids', defaultSets: 4, defaultReps: 15, defaultWeightKg: 12 },
    { name: 'Bodyweight Dips', category: 'push', targetMuscle: 'Lower Chest & Triceps', defaultSets: 3, defaultReps: 10, defaultWeightKg: 0 },
  ],
  pull: [
    { name: 'Barbell Bent-Over Row', category: 'pull', targetMuscle: 'Mid-Back & Lats', defaultSets: 4, defaultReps: 8, defaultWeightKg: 75 },
    { name: 'Wide-Grip Lat Pulldown', category: 'pull', targetMuscle: 'Lats Width', defaultSets: 3, defaultReps: 10, defaultWeightKg: 65 },
    { name: 'Seated Cable Row', category: 'pull', targetMuscle: 'Rhomboids & Traps', defaultSets: 3, defaultReps: 12, defaultWeightKg: 60 },
    { name: 'Face Pull with Rope', category: 'pull', targetMuscle: 'Rear Delts & Rotators', defaultSets: 4, defaultReps: 15, defaultWeightKg: 25 },
    { name: 'Standing Barbell Bicep Curl', category: 'pull', targetMuscle: 'Biceps Brachii', defaultSets: 3, defaultReps: 10, defaultWeightKg: 35 },
    { name: 'Dumbbell Hammer Curl', category: 'pull', targetMuscle: 'Brachialis & Forearms', defaultSets: 3, defaultReps: 12, defaultWeightKg: 16 },
  ],
  legs: [
    { name: 'Barbell Back Squat', category: 'legs', targetMuscle: 'Quadriceps & Glutes', defaultSets: 4, defaultReps: 8, defaultWeightKg: 100 },
    { name: 'Romanian Deadlift (RDL)', category: 'legs', targetMuscle: 'Hamstrings & Glutes', defaultSets: 3, defaultReps: 10, defaultWeightKg: 85 },
    { name: '45-Degree Leg Press', category: 'legs', targetMuscle: 'Leg Hypertrophy', defaultSets: 3, defaultReps: 12, defaultWeightKg: 180 },
    { name: 'Standing Calf Raise', category: 'legs', targetMuscle: 'Calves (Gastrocnemius)', defaultSets: 4, defaultReps: 15, defaultWeightKg: 50 },
    { name: 'Lying Hamstring Curl', category: 'legs', targetMuscle: 'Hamstring Knee Flexion', defaultSets: 3, defaultReps: 12, defaultWeightKg: 45 },
    { name: 'Walking Dumbbell Lunges', category: 'legs', targetMuscle: 'Glutes & Quads', defaultSets: 3, defaultReps: 10, defaultWeightKg: 20 },
  ],
};

// Greek God aesthetic specialization accessory exercises appended when goal = "greek_god"
export const GREEK_GOD_ACCESSORIES: ExerciseTemplate[] = [
  { name: 'Dumbbell Lateral Raise', category: 'accessory', targetMuscle: 'Lateral Deltoids (Clavicle Width)', defaultSets: 4, defaultReps: 15, defaultWeightKg: 12 },
  { name: 'Face Pull with External Rotation', category: 'accessory', targetMuscle: 'Rear Delts & Posture', defaultSets: 3, defaultReps: 15, defaultWeightKg: 25 },
  { name: 'Incline Dumbbell Curl', category: 'accessory', targetMuscle: 'Biceps Long Head (Peak)', defaultSets: 3, defaultReps: 12, defaultWeightKg: 14 },
  { name: 'Kneeling Cable Crunch', category: 'accessory', targetMuscle: 'Rectus Abdominis (Core Density)', defaultSets: 3, defaultReps: 15, defaultWeightKg: 40 },
];

/**
 * Determine the next split day based on the user's latest logged session.
 */
export function getNextSplit(lastSplit?: SplitType): SplitType {
  if (!lastSplit) return 'push';
  if (lastSplit === 'push') return 'pull';
  if (lastSplit === 'pull') return 'legs';
  return 'push';
}

/**
 * Builds a initial workout session for a given split and goal.
 */
export function buildWorkoutSession(split: SplitType, isGreekGod: boolean): WorkoutExercise[] {
  const baseTemplates = EXERCISE_LIBRARY[split] || EXERCISE_LIBRARY.push;
  const initialExercises: WorkoutExercise[] = baseTemplates.slice(0, 4).map((t, idx) => ({
    id: `ex-${split}-${idx}-${Date.now()}`,
    name: t.name,
    category: t.category,
    sets: Array.from({ length: t.defaultSets }).map(() => ({
      reps: t.defaultReps,
      weightKg: t.defaultWeightKg,
      completed: false,
    })),
  }));

  if (isGreekGod) {
    // Append Greek God accessories that aren't already present
    GREEK_GOD_ACCESSORIES.forEach((acc, idx) => {
      const alreadyPresent = initialExercises.some((e) => e.name.toLowerCase() === acc.name.toLowerCase());
      if (!alreadyPresent) {
        initialExercises.push({
          id: `ex-acc-${idx}-${Date.now()}`,
          name: acc.name,
          category: 'accessory',
          sets: Array.from({ length: acc.defaultSets }).map(() => ({
            reps: acc.defaultReps,
            weightKg: acc.defaultWeightKg,
            completed: false,
          })),
        });
      }
    });
  }

  return initialExercises;
}
