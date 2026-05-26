/** Shape returned by https://exercisedb.p.rapidapi.com/exercises */
export interface ExerciseDbItem {
  id: string;
  name: string;
  bodyPart: string;          // e.g. 'chest', 'back', 'upper legs'
  target: string;            // primary muscle, e.g. 'pectorals'
  secondaryMuscles?: string[];
  equipment: string;         // e.g. 'barbell', 'body weight'
  gifUrl: string;
  instructions?: string[];
}

/** Cleaned & normalised exercise model used inside the app. */
export interface Exercise {
  id: string;
  name: string;
  bodyPart: string;
  target: string;
  secondaryMuscles: string[];
  equipment: string;
  gifUrl: string;
  instructions: string[];
}

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
