export const ONBOARDING_KEY = "ws-os:onboarding:v1";

export type Language = "pt-BR" | "en";
export type ThemeChoice = "system" | "light" | "dark";
export type TextScale = 1 | 1.25 | 1.5;
export type OnboardingStep = "welcome" | "preferences" | "tutorial";

export interface OnboardingRecord {
  version: 1;
  completed: boolean;
  step: OnboardingStep;
  language: Language;
  theme: ThemeChoice;
  reducedMotion: boolean;
  textScale: TextScale;
}

export function selectLanguage(browserLanguage: string): Language {
  return browserLanguage.toLowerCase().startsWith("pt") ? "pt-BR" : "en";
}

export function createOnboardingRecord(
  browserLanguage: string
): OnboardingRecord {
  return {
    version: 1,
    completed: false,
    step: "welcome",
    language: selectLanguage(browserLanguage),
    theme: "system",
    reducedMotion: false,
    textScale: 1
  };
}

export function parseOnboardingRecord(value: unknown): OnboardingRecord {
  if (!value || typeof value !== "object") {
    throw new Error("Registro de primeiro acesso inválido");
  }

  const record = value as Record<string, unknown>;
  if (
    record.version !== 1 ||
    typeof record.completed !== "boolean" ||
    (record.completed === true && record.step !== "tutorial") ||
    !["welcome", "preferences", "tutorial"].some(
      (step) => step === record.step
    ) ||
    !["pt-BR", "en"].some((language) => language === record.language) ||
    !["system", "light", "dark"].some((theme) => theme === record.theme) ||
    typeof record.reducedMotion !== "boolean" ||
    typeof record.textScale !== "number" ||
    ![1, 1.25, 1.5].includes(record.textScale)
  ) {
    throw new Error("Versão ou conteúdo de primeiro acesso incompatível");
  }

  return {
    version: 1,
    completed: record.completed,
    step: record.step as OnboardingStep,
    language: record.language as Language,
    theme: record.theme as ThemeChoice,
    reducedMotion: record.reducedMotion,
    textScale: record.textScale as TextScale
  };
}
