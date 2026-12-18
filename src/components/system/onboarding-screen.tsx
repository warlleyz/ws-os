"use client";

import { Button } from "../ui/button";
import type {
  Language,
  OnboardingRecord,
  TextScale,
  ThemeChoice
} from "../../system/onboarding/record";
import styles from "./onboarding-screen.module.css";

export interface OnboardingScreenProps {
  record: OnboardingRecord;
  onChange(record: OnboardingRecord): void;
  onAdvance(): void;
  onSkip(): void;
}

const copy = {
  "pt-BR": {
    welcomeTitle: "Bem-vindo ao warlleys.dev",
    welcomeText:
      "Este portfólio será apresentado como um ambiente virtual. Você pode ajustar a experiência antes de entrar.",
    preferencesTitle: "Ajuste sua experiência",
    tutorialTitle: "Como navegar",
    tutorialText:
      "O ambiente abre aplicativos dentro da página. Recarregar reinicia a sessão; suas preferências ficam salvas neste navegador quando o armazenamento está disponível.",
    language: "Idioma",
    theme: "Tema",
    system: "Acompanhar dispositivo",
    light: "Claro",
    dark: "Escuro",
    textScale: "Tamanho do texto",
    reducedMotion: "Reduzir movimento",
    continue: "Continuar",
    finish: "Concluir",
    skip: "Pular apresentação"
  },
  en: {
    welcomeTitle: "Welcome to warlleys.dev",
    welcomeText:
      "This portfolio will be presented as a virtual environment. You can adjust the experience before entering.",
    preferencesTitle: "Adjust your experience",
    tutorialTitle: "How to navigate",
    tutorialText:
      "The environment opens apps within the page. Reloading restarts the session; your preferences remain in this browser when storage is available.",
    language: "Language",
    theme: "Theme",
    system: "Follow device",
    light: "Light",
    dark: "Dark",
    textScale: "Text size",
    reducedMotion: "Reduce motion",
    continue: "Continue",
    finish: "Finish",
    skip: "Skip introduction"
  }
} as const;

export function OnboardingScreen({
  record,
  onChange,
  onAdvance,
  onSkip
}: OnboardingScreenProps) {
  const labels = copy[record.language];

  return (
    <section className={styles.flow} aria-labelledby="onboarding-title">
      {record.step === "welcome" && (
        <>
          <h2 id="onboarding-title">{labels.welcomeTitle}</h2>
          <p>{labels.welcomeText}</p>
        </>
      )}

      {record.step === "preferences" && (
        <>
          <h2 id="onboarding-title">{labels.preferencesTitle}</h2>
          <div className={styles.fields}>
            <label>
              {labels.language}
              <select
                value={record.language}
                onChange={(event) =>
                  onChange({
                    ...record,
                    language: event.target.value as Language
                  })
                }
              >
                <option value="pt-BR">Português (Brasil)</option>
                <option value="en">English</option>
              </select>
            </label>

            <label>
              {labels.theme}
              <select
                value={record.theme}
                onChange={(event) =>
                  onChange({
                    ...record,
                    theme: event.target.value as ThemeChoice
                  })
                }
              >
                <option value="system">{labels.system}</option>
                <option value="light">{labels.light}</option>
                <option value="dark">{labels.dark}</option>
              </select>
            </label>

            <label>
              {labels.textScale}
              <select
                value={record.textScale}
                onChange={(event) =>
                  onChange({
                    ...record,
                    textScale: Number(event.target.value) as TextScale
                  })
                }
              >
                <option value="1">100%</option>
                <option value="1.25">125%</option>
                <option value="1.5">150%</option>
              </select>
            </label>

            <label className={styles.checkbox}>
              <input
                type="checkbox"
                checked={record.reducedMotion}
                onChange={(event) =>
                  onChange({
                    ...record,
                    reducedMotion: event.target.checked
                  })
                }
              />
              {labels.reducedMotion}
            </label>
          </div>
        </>
      )}

      {record.step === "tutorial" && (
        <>
          <h2 id="onboarding-title">{labels.tutorialTitle}</h2>
          <p>{labels.tutorialText}</p>
        </>
      )}

      <div className={styles.actions}>
        <Button variant="quiet" onClick={onSkip}>
          {labels.skip}
        </Button>
        <Button variant="primary" onClick={onAdvance}>
          {record.step === "tutorial" ? labels.finish : labels.continue}
        </Button>
      </div>
    </section>
  );
}
