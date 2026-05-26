import type { OnboardingAnswers } from '@/types/onboarding';
import type { TranslationKey } from '@/i18n';

/**
 * Declarative description of every onboarding question. The flow renderer
 * is generic and walks this list — adding a new question is a one-line
 * change here. Each entry binds a question type, the answer key it writes
 * to, and the i18n keys used to render its title / subtitle / options.
 */

export type StepKind = 'single' | 'multi' | 'number' | 'tags';

export interface BaseStep {
  id: keyof OnboardingAnswers;
  kind: StepKind;
  /** Top-level translation prefix (e.g. 'gender', 'goal') under onboarding.questions */
  i18nKey: keyof typeof QUESTION_KEY_MAP;
  optional?: boolean;
}

export interface ChoiceStep extends BaseStep {
  kind: 'single' | 'multi';
  options: { value: string; labelKey: TranslationKey }[];
}

export interface NumberStep extends BaseStep {
  kind: 'number';
  min: number;
  max: number;
  default: number;
  unit: 'years' | 'cm' | 'kg' | 'days';
}

export interface TagsStep extends BaseStep {
  kind: 'tags';
  /** Suggested chips the user can add with one tap. Free text supported too. */
  suggestionsKey?: TranslationKey;
  placeholderKey: TranslationKey;
}

export type Step = ChoiceStep | NumberStep | TagsStep;

const QUESTION_KEY_MAP = {
  gender: 'onboarding.questions.gender',
  age: 'onboarding.questions.age',
  height: 'onboarding.questions.height',
  weight: 'onboarding.questions.weight',
  goal: 'onboarding.questions.goal',
  experience: 'onboarding.questions.experience',
  injuries: 'onboarding.questions.injuries',
  equipment: 'onboarding.questions.equipment',
  location: 'onboarding.questions.location',
  days: 'onboarding.questions.days',
  style: 'onboarding.questions.style',
  dislikes: 'onboarding.questions.dislikes',
  diet: 'onboarding.questions.diet',
} as const;

export const TITLE_FOR = (key: keyof typeof QUESTION_KEY_MAP) =>
  `${QUESTION_KEY_MAP[key]}.title` as TranslationKey;
export const SUBTITLE_FOR = (key: keyof typeof QUESTION_KEY_MAP) =>
  `${QUESTION_KEY_MAP[key]}.subtitle` as TranslationKey;

const opt = (value: string, labelKey: TranslationKey) => ({ value, labelKey });

export const ONBOARDING_STEPS: Step[] = [
  {
    id: 'gender',
    kind: 'single',
    i18nKey: 'gender',
    options: [
      opt('male', 'onboarding.options.gender.male'),
      opt('female', 'onboarding.options.gender.female'),
      opt('other', 'onboarding.options.gender.other'),
      opt('preferNot', 'onboarding.options.gender.preferNot'),
    ],
  },
  { id: 'age', kind: 'number', i18nKey: 'age', min: 13, max: 90, default: 28, unit: 'years' },
  { id: 'height', kind: 'number', i18nKey: 'height', min: 130, max: 230, default: 175, unit: 'cm' },
  { id: 'weight', kind: 'number', i18nKey: 'weight', min: 35, max: 200, default: 75, unit: 'kg' },
  {
    id: 'goal',
    kind: 'single',
    i18nKey: 'goal',
    options: [
      opt('loseFat', 'onboarding.options.goal.loseFat'),
      opt('buildMuscle', 'onboarding.options.goal.buildMuscle'),
      opt('getStronger', 'onboarding.options.goal.getStronger'),
      opt('improveEndurance', 'onboarding.options.goal.improveEndurance'),
      opt('stayFit', 'onboarding.options.goal.stayFit'),
      opt('athletic', 'onboarding.options.goal.athletic'),
    ],
  },
  {
    id: 'experience',
    kind: 'single',
    i18nKey: 'experience',
    options: [
      opt('beginner', 'onboarding.options.experience.beginner'),
      opt('intermediate', 'onboarding.options.experience.intermediate'),
      opt('advanced', 'onboarding.options.experience.advanced'),
    ],
  },
  {
    id: 'injuries',
    kind: 'multi',
    i18nKey: 'injuries',
    options: [
      opt('none', 'onboarding.options.injuries.none'),
      opt('lowerBack', 'onboarding.options.injuries.lowerBack'),
      opt('knee', 'onboarding.options.injuries.knee'),
      opt('shoulder', 'onboarding.options.injuries.shoulder'),
      opt('wrist', 'onboarding.options.injuries.wrist'),
      opt('ankle', 'onboarding.options.injuries.ankle'),
      opt('neck', 'onboarding.options.injuries.neck'),
      opt('hip', 'onboarding.options.injuries.hip'),
    ],
  },
  {
    id: 'equipment',
    kind: 'multi',
    i18nKey: 'equipment',
    options: [
      opt('none', 'onboarding.options.equipment.none'),
      opt('dumbbells', 'onboarding.options.equipment.dumbbells'),
      opt('barbell', 'onboarding.options.equipment.barbell'),
      opt('kettlebell', 'onboarding.options.equipment.kettlebell'),
      opt('bands', 'onboarding.options.equipment.bands'),
      opt('pullupBar', 'onboarding.options.equipment.pullupBar'),
      opt('bench', 'onboarding.options.equipment.bench'),
      opt('machines', 'onboarding.options.equipment.machines'),
      opt('cardio', 'onboarding.options.equipment.cardio'),
    ],
  },
  {
    id: 'location',
    kind: 'single',
    i18nKey: 'location',
    options: [
      opt('home', 'onboarding.options.location.home'),
      opt('gym', 'onboarding.options.location.gym'),
      opt('outdoor', 'onboarding.options.location.outdoor'),
      opt('mixed', 'onboarding.options.location.mixed'),
    ],
  },
  { id: 'daysPerWeek', kind: 'number', i18nKey: 'days', min: 1, max: 7, default: 4, unit: 'days' },
  {
    id: 'style',
    kind: 'single',
    i18nKey: 'style',
    options: [
      opt('strength', 'onboarding.options.style.strength'),
      opt('hypertrophy', 'onboarding.options.style.hypertrophy'),
      opt('hiit', 'onboarding.options.style.hiit'),
      opt('functional', 'onboarding.options.style.functional'),
      opt('calisthenics', 'onboarding.options.style.calisthenics'),
      opt('cardio', 'onboarding.options.style.cardio'),
      opt('mobility', 'onboarding.options.style.mobility'),
    ],
  },
  {
    id: 'dislikedExercises',
    kind: 'tags',
    i18nKey: 'dislikes',
    placeholderKey: 'onboarding.questions.dislikes.title',
    optional: true,
  },
  {
    id: 'diet',
    kind: 'single',
    i18nKey: 'diet',
    options: [
      opt('none', 'onboarding.options.diet.none'),
      opt('vegetarian', 'onboarding.options.diet.vegetarian'),
      opt('vegan', 'onboarding.options.diet.vegan'),
      opt('keto', 'onboarding.options.diet.keto'),
      opt('mediterranean', 'onboarding.options.diet.mediterranean'),
      opt('highProtein', 'onboarding.options.diet.highProtein'),
    ],
  },
];

export const STEP_COUNT = ONBOARDING_STEPS.length;
