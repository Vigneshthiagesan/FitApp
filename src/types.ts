export type Sex = 'male' | 'female';

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type FitnessGoal = 'cut' | 'maintain' | 'bulk' | 'greek_god';

export type SplitType = 'push' | 'pull' | 'legs';

export interface UserProfile {
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: FitnessGoal;
  goalCalories: number;
  goalProtein: number;
  goalCarbs: number;
  goalFat: number;
  onboarded: boolean;
}

export interface WorkoutExerciseSet {
  reps: number;
  weightKg: number;
  completed?: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  category: 'push' | 'pull' | 'legs' | 'accessory';
  sets: WorkoutExerciseSet[];
}

export interface WorkoutLog {
  id: string;
  date: string; // ISO string
  title: string;
  split: SplitType;
  exercises: WorkoutExercise[];
  volumeKg: number;
  notes?: string;
}

export interface FoodLog {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  name: string;
  description?: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  photoUrl?: string;
  confidence?: 'low' | 'medium' | 'high';
}

export interface WeightLog {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
}

export interface FoodVisionResult {
  name: string;
  description: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  confidence: 'low' | 'medium' | 'high';
  previewUrl?: string;
}

export interface ProgressiveAdvice {
  recommendation: string;
  suggestedWeightKg: number;
  targetReps: number;
}
