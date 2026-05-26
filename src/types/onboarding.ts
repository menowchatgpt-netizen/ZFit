export type Gender = 'male' | 'female' | 'other' | 'preferNot';

export type FitnessGoal =
  | 'loseFat'
  | 'buildMuscle'
  | 'getStronger'
  | 'improveEndurance'
  | 'stayFit'
  | 'athletic';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type InjuryArea =
  | 'none'
  | 'lowerBack'
  | 'knee'
  | 'shoulder'
  | 'wrist'
  | 'ankle'
  | 'neck'
  | 'hip';

export type Equipment =
  | 'none'
  | 'dumbbells'
  | 'barbell'
  | 'kettlebell'
  | 'bands'
  | 'pullupBar'
  | 'bench'
  | 'machines'
  | 'cardio';

export type WorkoutLocation = 'home' | 'gym' | 'outdoor' | 'mixed';

export type WorkoutStyle =
  | 'strength'
  | 'hypertrophy'
  | 'hiit'
  | 'functional'
  | 'calisthenics'
  | 'cardio'
  | 'mobility';

export type DietaryPreference =
  | 'none'
  | 'vegetarian'
  | 'vegan'
  | 'keto'
  | 'mediterranean'
  | 'highProtein';

export interface OnboardingAnswers {
  gender: Gender;
  age: number;
  /** centimeters */
  height: number;
  /** kilograms */
  weight: number;
  goal: FitnessGoal;
  experience: ExperienceLevel;
  injuries: InjuryArea[];
  equipment: Equipment[];
  location: WorkoutLocation;
  daysPerWeek: number;
  style: WorkoutStyle;
  dislikedExercises: string[];
  diet: DietaryPreference;
}
