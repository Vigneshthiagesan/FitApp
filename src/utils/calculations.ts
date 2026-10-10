import { ActivityLevel, FitnessGoal, Sex } from '../types';

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, { label: string; desc: string }> = {
  sedentary: { label: 'Sedentary', desc: 'Desk job, little to no formal exercise' },
  light: { label: 'Light', desc: '1-3 workout sessions per week' },
  moderate: { label: 'Moderate', desc: '3-5 training sessions per week' },
  active: { label: 'Active', desc: '6-7 hard gym sessions per week' },
  very_active: { label: 'Very Active', desc: 'Intense physical labor or twice-daily training' },
};

export const GOAL_CONFIG: Record<
  FitnessGoal,
  { label: string; multiplier: number; proteinGPerKg: number; tagline: string; coachingNote: string }
> = {
  cut: {
    label: 'Cut (Fat Loss)',
    multiplier: 0.8, // -20%
    proteinGPerKg: 2.2,
    tagline: 'Deficit (-20%) preserving maximal lean muscle mass',
    coachingNote: 'Full-body + cardio finishers to preserve strength and muscle tissue in a deficit.',
  },
  maintain: {
    label: 'Maintain',
    multiplier: 1.0, // +0%
    proteinGPerKg: 2.0,
    tagline: 'Energy equilibrium for body recomposition',
    coachingNote: 'Balanced training split focused on performance benchmarks and progressive overload.',
  },
  bulk: {
    label: 'Bulk (Muscle Gain)',
    multiplier: 1.15, // +15%
    proteinGPerKg: 2.0,
    tagline: 'Controlled surplus (+15%) powering hypertrophy',
    coachingNote: 'Higher-volume PPL with dedicated progressive overload to maximize mechanical tension.',
  },
  greek_god: {
    label: 'Greek God (Lean Aesthetic)',
    multiplier: 0.95, // -5%
    proteinGPerKg: 2.2,
    tagline: 'Slight deficit (-5%) emphasizing V-Taper & shoulder density',
    coachingNote: 'PPL hypertrophy with automatic accessory work targeting lateral delts, biceps, and core.',
  },
};

/**
 * Calculates BMR using the Mifflin-St Jeor equation.
 */
export function calculateBMR(age: number, sex: Sex, heightCm: number, weightKg: number): number {
  if (sex === 'male') {
    return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + 5);
  }
  return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age - 161);
}

/**
 * Calculates Total Daily Energy Expenditure (TDEE).
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

/**
 * Calculates BMI and classifies it.
 */
export function calculateBMI(heightCm: number, weightKg: number): {
  bmi: number;
  category: 'Underweight' | 'Normal weight' | 'Overweight' | 'Obese';
  color: string;
} {
  const heightM = heightCm / 100;
  if (heightM <= 0) return { bmi: 0, category: 'Normal weight', color: 'text-slate-400' };

  const rawBmi = weightKg / (heightM * heightM);
  const bmi = Math.round(rawBmi * 10) / 10;

  if (bmi < 18.5) {
    return { bmi, category: 'Underweight', color: 'text-amber-400' };
  } else if (bmi < 25.0) {
    return { bmi, category: 'Normal weight', color: 'text-emerald-400' };
  } else if (bmi < 30.0) {
    return { bmi, category: 'Overweight', color: 'text-amber-400' };
  } else {
    return { bmi, category: 'Obese', color: 'text-rose-400' };
  }
}

/**
 * Calculates daily calorie and macronutrient breakdown from physical metrics and goal.
 */
export function calculateTargets(
  age: number,
  sex: Sex,
  heightCm: number,
  weightKg: number,
  activityLevel: ActivityLevel,
  goal: FitnessGoal
) {
  const bmr = calculateBMR(age, sex, heightCm, weightKg);
  const tdee = calculateTDEE(bmr, activityLevel);
  const goalConf = GOAL_CONFIG[goal];

  const goalCalories = Math.round(tdee * goalConf.multiplier);
  const goalProtein = Math.round(weightKg * goalConf.proteinGPerKg);
  const goalFat = Math.round((goalCalories * 0.25) / 9);

  // Carbs = remaining calories divided by 4
  const proteinCals = goalProtein * 4;
  const fatCals = goalFat * 9;
  const remainingCals = Math.max(0, goalCalories - proteinCals - fatCals);
  const goalCarbs = Math.round(remainingCals / 4);

  return {
    bmr,
    tdee,
    goalCalories,
    goalProtein,
    goalCarbs,
    goalFat,
  };
}

/**
 * Helper to compute total workout tonnage (Volume in kg).
 */
export function computeWorkoutVolume(exercises: Array<{ sets: Array<{ reps: number; weightKg: number }> }>): number {
  return exercises.reduce((sum, ex) => {
    const exerciseVol = ex.sets.reduce((sSum, set) => sSum + (set.reps || 0) * (set.weightKg || 0), 0);
    return sum + exerciseVol;
  }, 0);
}
