import React, { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import * as Localization from 'expo-localization';

import { en, type Dictionary } from './en';
import { ru } from './ru';
import { useLocaleStore, type Locale } from '@/stores/localeStore';

/**
 * Lightweight, fully-typed i18n core.
 * - Keys are typed as deep dot-paths derived from the English dictionary.
 * - Supports `{{var}}` interpolation.
 * - Switching locale is instant — no app reload, no bundle reload.
 */

export const dictionaries: Record<Locale, Dictionary> = { en, ru };

export const SUPPORTED_LOCALES: Locale[] = ['en', 'ru'];

// ---------- Type-level dot-path generation ---------- //
type Primitive = string | number | boolean | null | undefined;
type Join<K, P> = K extends string | number
  ? P extends string | number
    ? `${K}${'' extends P ? '' : '.'}${P}`
    : never
  : never;

type Paths<T, D extends number = 6> = [D] extends [never]
  ? never
  : T extends Primitive
  ? ''
  : {
      [K in keyof T]-?: K extends string | number
        ? T[K] extends Primitive
          ? `${K}`
          : `${K}` | Join<K, Paths<T[K], Prev[D]>>
        : never;
    }[keyof T];

type Prev = [never, 0, 1, 2, 3, 4, 5, 6];

export type TranslationKey = Paths<Dictionary>;

// ---------- Runtime resolution ---------- //
function resolve(dict: Dictionary, key: string): string {
  const parts = key.split('.');
  let node: unknown = dict;
  for (const p of parts) {
    if (node && typeof node === 'object' && p in (node as Record<string, unknown>)) {
      node = (node as Record<string, unknown>)[p];
    } else {
      return key;
    }
  }
  return typeof node === 'string' ? node : key;
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, name) =>
    name in vars ? String(vars[name]) : `{{${name}}}`,
  );
}

// ---------- Context ---------- //
interface I18nValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = useLocaleStore((s) => s.locale);
  const setLocaleStored = useLocaleStore((s) => s.setLocale);
  const hydrate = useLocaleStore((s) => s.hydrate);

  useEffect(() => {
    // Initial hydration — falls back to device locale on first launch.
    void (async () => {
      const had = await hydrate();
      if (!had) {
        const device = Localization.getLocales()?.[0]?.languageCode;
        const initial: Locale = device === 'ru' ? 'ru' : 'en';
        setLocaleStored(initial);
      }
    })();
  }, [hydrate, setLocaleStored]);

  const dict = dictionaries[locale] ?? en;

  const t = useCallback<I18nValue['t']>(
    (key, vars) => interpolate(resolve(dict, key as string), vars),
    [dict],
  );

  const value = useMemo<I18nValue>(
    () => ({ locale, setLocale: setLocaleStored, t }),
    [locale, setLocaleStored, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}

/** Sugar hook returning only `t` for less verbose call sites. */
export function useT(): I18nValue['t'] {
  return useI18n().t;
}
