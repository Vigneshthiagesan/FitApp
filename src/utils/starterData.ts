import { FoodLog, SplitType, UserProfile, WeightLog, WorkoutLog } from '../types';
import { calculateTargets } from './calculations';

const STORAGE_KEYS = {
  PROFILE: 'fitforge_profile_v1',
  WORKOUTS: 'fitforge_workouts_v1',
  FOOD_LOGS: 'fitforge_food_logs_v1',
  WEIGHT_LOGS: 'fitforge_weight_logs_v1',
};

// Formats a Date object into YYYY-MM-DD in local time
export function formatDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Generate Date object offset by N days from today
export function getOffsetDate(offsetDays: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d;
}

export function generateStarterProfile(): UserProfile {
  const age = 26;
  const sex = 'male';
  const heightCm = 180;
  const weightKg = 78.5;
  const activityLevel = 'moderate';
  const goal = 'greek_god';

  const targets = calculateTargets(age, sex, heightCm, weightKg, activityLevel, goal);

  return {
    age,
    sex,
    heightCm,
    weightKg,
    activityLevel,
    goal,
    goalCalories: targets.goalCalories,
    goalProtein: targets.goalProtein,
    goalCarbs: targets.goalCarbs,
    goalFat: targets.goalFat,
    onboarded: true,
  };
}

export function generateStarterWorkouts(): WorkoutLog[] {
  return [
    {
      id: 'w-seed-5',
      date: getOffsetDate(-6).toISOString(),
      title: 'Push Day: Heavy Chest & Delts',
      split: 'push',
      volumeKg: 10480,
      notes: 'Strong bench press triples. Shoulder pump with Greek God lateral raises.',
      exercises: [
        {
          id: 'ex-bench',
          name: 'Barbell Bench Press',
          category: 'push',
          sets: [
            { reps: 8, weightKg: 80, completed: true },
            { reps: 8, weightKg: 82.5, completed: true },
            { reps: 7, weightKg: 85, completed: true },
            { reps: 6, weightKg: 85, completed: true },
          ],
        },
        {
          id: 'ex-incline-db',
          name: 'Incline Dumbbell Press',
          category: 'push',
          sets: [
            { reps: 10, weightKg: 30, completed: true },
            { reps: 10, weightKg: 30, completed: true },
            { reps: 9, weightKg: 32, completed: true },
          ],
        },
        {
          id: 'ex-ohp',
          name: 'Standing Overhead Press',
          category: 'push',
          sets: [
            { reps: 8, weightKg: 50, completed: true },
            { reps: 8, weightKg: 52.5, completed: true },
            { reps: 7, weightKg: 52.5, completed: true },
          ],
        },
        {
          id: 'ex-lat-raise',
          name: 'Dumbbell Lateral Raise',
          category: 'accessory',
          sets: [
            { reps: 15, weightKg: 12, completed: true },
            { reps: 15, weightKg: 12, completed: true },
            { reps: 14, weightKg: 14, completed: true },
            { reps: 12, weightKg: 14, completed: true },
          ],
        },
        {
          id: 'ex-face-pull',
          name: 'Face Pull with External Rotation',
          category: 'accessory',
          sets: [
            { reps: 15, weightKg: 27.5, completed: true },
            { reps: 15, weightKg: 27.5, completed: true },
            { reps: 15, weightKg: 30, completed: true },
          ],
        },
      ],
    },
    {
      id: 'w-seed-4',
      date: getOffsetDate(-5).toISOString(),
      title: 'Pull Day: Lat Width & Bicep Peak',
      split: 'pull',
      volumeKg: 9940,
      notes: 'Controlled eccentrics on lat pulldowns. Forearms feeling solid.',
      exercises: [
        {
          id: 'ex-barbell-row',
          name: 'Barbell Bent-Over Row',
          category: 'pull',
          sets: [
            { reps: 8, weightKg: 75, completed: true },
            { reps: 8, weightKg: 77.5, completed: true },
            { reps: 8, weightKg: 80, completed: true },
          ],
        },
        {
          id: 'ex-lat-pulldown',
          name: 'Wide-Grip Lat Pulldown',
          category: 'pull',
          sets: [
            { reps: 10, weightKg: 65, completed: true },
            { reps: 10, weightKg: 70, completed: true },
            { reps: 8, weightKg: 72.5, completed: true },
          ],
        },
        {
          id: 'ex-cable-row',
          name: 'Seated Cable Row',
          category: 'pull',
          sets: [
            { reps: 12, weightKg: 60, completed: true },
            { reps: 10, weightKg: 65, completed: true },
            { reps: 10, weightKg: 65, completed: true },
          ],
        },
        {
          id: 'ex-incline-curl',
          name: 'Incline Dumbbell Curl',
          category: 'accessory',
          sets: [
            { reps: 12, weightKg: 14, completed: true },
            { reps: 12, weightKg: 14, completed: true },
            { reps: 10, weightKg: 16, completed: true },
          ],
        },
      ],
    },
    {
      id: 'w-seed-3',
      date: getOffsetDate(-4).toISOString(),
      title: 'Legs Day: Quad & Posterior Chain',
      split: 'legs',
      volumeKg: 13620,
      notes: 'Hit squat working sets at 105kg. Posterior chain fired up.',
      exercises: [
        {
          id: 'ex-squat',
          name: 'Barbell Back Squat',
          category: 'legs',
          sets: [
            { reps: 8, weightKg: 100, completed: true },
            { reps: 8, weightKg: 105, completed: true },
            { reps: 6, weightKg: 105, completed: true },
          ],
        },
        {
          id: 'ex-rdl',
          name: 'Romanian Deadlift (RDL)',
          category: 'legs',
          sets: [
            { reps: 10, weightKg: 85, completed: true },
            { reps: 10, weightKg: 90, completed: true },
            { reps: 8, weightKg: 95, completed: true },
          ],
        },
        {
          id: 'ex-leg-press',
          name: '45-Degree Leg Press',
          category: 'legs',
          sets: [
            { reps: 12, weightKg: 180, completed: true },
            { reps: 12, weightKg: 200, completed: true },
            { reps: 10, weightKg: 210, completed: true },
          ],
        },
        {
          id: 'ex-abs',
          name: 'Kneeling Cable Crunch',
          category: 'accessory',
          sets: [
            { reps: 15, weightKg: 42.5, completed: true },
            { reps: 15, weightKg: 45, completed: true },
            { reps: 15, weightKg: 45, completed: true },
          ],
        },
      ],
    },
    {
      id: 'w-seed-2',
      date: getOffsetDate(-2).toISOString(),
      title: 'Push Day: Incline Focus & Hypertrophy',
      split: 'push',
      volumeKg: 11150,
      notes: 'Added 2.5kg to incline dumbbells. Clean form on dips.',
      exercises: [
        {
          id: 'ex-incline-db-2',
          name: 'Incline Dumbbell Press',
          category: 'push',
          sets: [
            { reps: 10, weightKg: 32, completed: true },
            { reps: 10, weightKg: 32, completed: true },
            { reps: 8, weightKg: 34, completed: true },
          ],
        },
        {
          id: 'ex-bench-2',
          name: 'Barbell Bench Press',
          category: 'push',
          sets: [
            { reps: 8, weightKg: 82.5, completed: true },
            { reps: 8, weightKg: 85, completed: true },
            { reps: 7, weightKg: 85, completed: true },
          ],
        },
        {
          id: 'ex-dips',
          name: 'Bodyweight Dips',
          category: 'push',
          sets: [
            { reps: 12, weightKg: 0, completed: true },
            { reps: 11, weightKg: 0, completed: true },
            { reps: 10, weightKg: 0, completed: true },
          ],
        },
        {
          id: 'ex-lat-raise-2',
          name: 'Dumbbell Lateral Raise',
          category: 'accessory',
          sets: [
            { reps: 15, weightKg: 14, completed: true },
            { reps: 15, weightKg: 14, completed: true },
            { reps: 14, weightKg: 14, completed: true },
          ],
        },
      ],
    },
    {
      id: 'w-seed-1',
      date: getOffsetDate(-1).toISOString(),
      title: 'Pull Day: Back Thickness & Delts',
      split: 'pull',
      volumeKg: 10540,
      notes: 'Last workout logged yesterday. Traps and rear delts primed.',
      exercises: [
        {
          id: 'ex-row-2',
          name: 'Barbell Bent-Over Row',
          category: 'pull',
          sets: [
            { reps: 8, weightKg: 80, completed: true },
            { reps: 8, weightKg: 80, completed: true },
            { reps: 8, weightKg: 82.5, completed: true },
          ],
        },
        {
          id: 'ex-pulldown-2',
          name: 'Wide-Grip Lat Pulldown',
          category: 'pull',
          sets: [
            { reps: 10, weightKg: 70, completed: true },
            { reps: 10, weightKg: 72.5, completed: true },
            { reps: 9, weightKg: 75, completed: true },
          ],
        },
        {
          id: 'ex-face-pull-2',
          name: 'Face Pull with External Rotation',
          category: 'accessory',
          sets: [
            { reps: 15, weightKg: 30, completed: true },
            { reps: 15, weightKg: 30, completed: true },
            { reps: 15, weightKg: 32.5, completed: true },
          ],
        },
        {
          id: 'ex-curl-2',
          name: 'Incline Dumbbell Curl',
          category: 'accessory',
          sets: [
            { reps: 12, weightKg: 14, completed: true },
            { reps: 12, weightKg: 14, completed: true },
            { reps: 10, weightKg: 16, completed: true },
          ],
        },
      ],
    },
  ];
}

export function generateStarterFoodLogs(): FoodLog[] {
  const logs: FoodLog[] = [];

  // Generate for days -6 to -1 plus today
  const mealsCatalog = [
    { name: 'Oatmeal with Whey & Blueberries', time: '08:30', cals: 520, p: 44, c: 68, f: 9, desc: 'Rolled oats, 1 scoop vanilla isolate, chia seeds, fresh berries' },
    { name: 'Grilled Chicken, Jasmine Rice & Broccoli', time: '13:00', cals: 680, p: 58, c: 82, f: 12, desc: '200g seasoned chicken breast, 1.5 cup rice, steamed broccoli' },
    { name: 'Greek Yogurt & Almond Butter Bowl', time: '16:45', cals: 360, p: 32, c: 22, f: 14, desc: '0% fat strained greek yogurt with 1 tbsp raw almond butter' },
    { name: 'Pan-Seared Salmon with Sweet Potato', time: '19:30', cals: 710, p: 48, c: 62, f: 26, desc: 'Atlantic salmon fillet, roasted sweet potato wedges, asparagus' },
  ];

  for (let i = 6; i >= 1; i--) {
    const dayStr = formatDate(getOffsetDate(-i));
    mealsCatalog.forEach((m, idx) => {
      logs.push({
        id: `food-seed-${i}-${idx}`,
        date: dayStr,
        time: m.time,
        name: m.name,
        description: m.desc,
        calories: m.cals,
        protein_g: m.p,
        carbs_g: m.c,
        fat_g: m.f,
        confidence: 'high',
      });
    });
  }

  // Today's starter logged meals (breakfast and lunch)
  const todayStr = formatDate(new Date());
  logs.push({
    id: `food-today-1`,
    date: todayStr,
    time: '08:15',
    name: 'Protein Oatmeal & Banana',
    description: '1 cup rolled oats, whey protein, sliced banana, cinnamon',
    calories: 540,
    protein_g: 45,
    carbs_g: 74,
    fat_g: 8,
    confidence: 'high',
  });
  logs.push({
    id: `food-today-2`,
    date: todayStr,
    time: '12:45',
    name: 'Chipotle Chicken Rice Bowl',
    description: 'Grilled chicken breast, brown rice, black beans, pico de gallo',
    calories: 670,
    protein_g: 54,
    carbs_g: 78,
    fat_g: 14,
    confidence: 'high',
  });

  return logs;
}

export function generateStarterWeightLogs(): WeightLog[] {
  const weights = [79.2, 79.1, 78.9, 78.8, 78.6, 78.7, 78.5, 78.4, 78.3, 78.2];
  return weights.map((w, idx) => {
    const offset = -(weights.length - 1 - idx);
    return {
      id: `w-log-${idx}`,
      date: formatDate(getOffsetDate(offset)),
      weightKg: w,
    };
  });
}

// Storage helpers
export function loadStoredProfile(): UserProfile {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error('Error loading stored profile:', e);
  }
  const starter = generateStarterProfile();
  saveStoredProfile(starter);
  return starter;
}

export function saveStoredProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error('Error saving profile:', e);
  }
}

export function loadStoredWorkouts(): WorkoutLog[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.WORKOUTS);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error('Error loading workouts:', e);
  }
  const starter = generateStarterWorkouts();
  saveStoredWorkouts(starter);
  return starter;
}

export function saveStoredWorkouts(workouts: WorkoutLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts));
  } catch (e) {
    console.error('Error saving workouts:', e);
  }
}

export function loadStoredFoodLogs(): FoodLog[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.FOOD_LOGS);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error('Error loading food logs:', e);
  }
  const starter = generateStarterFoodLogs();
  saveStoredFoodLogs(starter);
  return starter;
}

export function saveStoredFoodLogs(logs: FoodLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.FOOD_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Error saving food logs:', e);
  }
}

export function loadStoredWeightLogs(): WeightLog[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.WEIGHT_LOGS);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error('Error loading weight logs:', e);
  }
  const starter = generateStarterWeightLogs();
  saveStoredWeightLogs(starter);
  return starter;
}

export function saveStoredWeightLogs(logs: WeightLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WEIGHT_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Error saving weight logs:', e);
  }
}

export function resetAllDataToStarter(): {
  profile: UserProfile;
  workouts: WorkoutLog[];
  foodLogs: FoodLog[];
  weightLogs: WeightLog[];
} {
  const profile = generateStarterProfile();
  const workouts = generateStarterWorkouts();
  const foodLogs = generateStarterFoodLogs();
  const weightLogs = generateStarterWeightLogs();

  saveStoredProfile(profile);
  saveStoredWorkouts(workouts);
  saveStoredFoodLogs(foodLogs);
  saveStoredWeightLogs(weightLogs);

  return { profile, workouts, foodLogs, weightLogs };
}
