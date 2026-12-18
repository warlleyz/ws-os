"use client";

import { useEffect, useRef, useState } from "react";
import { ErrorState } from "../ui/error-state";
import { LoadingState } from "../ui/loading-state";
import { OnboardingScreen } from "./onboarding-screen";
import {
  createBootSession,
  type BootSession,
  type BootState
} from "../../system/boot/boot";
import { selectEnvironment } from "../../system/boot/select-environment";
import { applyAppearance } from "../../system/onboarding/appearance";
import {
  createOnboardingRecord,
  type OnboardingRecord
} from "../../system/onboarding/record";
import {
  loadOnboarding,
  saveOnboarding,
  type OnboardingLoadResult
} from "../../system/onboarding/storage";
import {
  createModuleRegistry,
  type ModuleRegistry
} from "../../system/registry";
import styles from "./boot-screen.module.css";

const phaseLabels: Record<BootState["phase"], string> = {
  idle: "Preparando inicialização",
  "selecting-environment": "Identificando o ambiente",
  "loading-services": "Preparando os serviços essenciais",
  ready: "Núcleo preparado",
  failed: "Não foi possível inicializar"
};

export interface BootScreenProps {
  initialDestination?: "about-me";
}

export function BootScreen({ initialDestination }: BootScreenProps) {
  const sessionRef = useRef<BootSession | null>(null);
  const registryRef = useRef<ModuleRegistry | null>(null);
  const storageRef = useRef<Storage | null>(null);
  const [state, setState] = useState<BootState>({ phase: "idle" });
  const [onboarding, setOnboarding] = useState<OnboardingLoadResult | null>(
    null
  );

  useEffect(() => {
    const session = createBootSession({
      selectEnvironment,
      loadServices: () => {
        registryRef.current = createModuleRegistry();
      }
    });
    sessionRef.current = session;

    const unsubscribe = session.subscribe((next) => {
      setState(next);
      if (next.phase !== "ready") return;

      let result: OnboardingLoadResult;
      try {
        storageRef.current = window.localStorage;
        result = loadOnboarding(storageRef.current, navigator.language);
      } catch {
        result = {
          record: createOnboardingRecord(navigator.language),
          persistenceAvailable: false
        };
      }

      applyAppearance(result.record);
      setOnboarding(result);
    });
    void session.start();

    return () => {
      unsubscribe();
      sessionRef.current = null;
      registryRef.current = null;
      storageRef.current = null;
    };
  }, []);

  function updateOnboarding(record: OnboardingRecord): void {
    applyAppearance(record);
    const saved =
      Boolean(onboarding?.persistenceAvailable && storageRef.current) &&
      saveOnboarding(storageRef.current!, record);

    setOnboarding({
      record,
      persistenceAvailable: saved
    });
  }

  function advance(): void {
    if (!onboarding) return;
    const record = onboarding.record;

    if (record.step === "welcome") {
      updateOnboarding({ ...record, step: "preferences" });
    } else if (record.step === "preferences") {
      updateOnboarding({ ...record, step: "tutorial" });
    } else {
      updateOnboarding({ ...record, completed: true });
    }
  }

  function skip(): void {
    if (!onboarding) return;
    updateOnboarding({
      ...onboarding.record,
      step: "tutorial",
      completed: true
    });
  }

  const language = onboarding?.record.language ?? "pt-BR";

  return (
    <main className={styles.page}>
      <section className={styles.panel} aria-labelledby="boot-title">
        <p className={styles.label}>
          warlleys.dev / {initialDestination ?? "os"}
        </p>
        <h1 id="boot-title">
          {state.phase === "ready" && language === "en"
            ? "Virtual environment"
            : "Ambiente virtual"}
        </h1>

        {state.phase === "failed" ? (
          <>
            <ErrorState
              message="A inicialização falhou. Verifique o navegador e tente novamente."
              onRetry={() => void sessionRef.current?.start()}
            />
            <p className={styles.diagnostic}>
              Código de diagnóstico: {state.errorCode}.
            </p>
          </>
        ) : state.phase !== "ready" || !onboarding ? (
          <LoadingState label={phaseLabels[state.phase]} />
        ) : (
          <>
            {!onboarding.persistenceAvailable && (
              <p role="alert" className={styles.diagnostic}>
                {language === "pt-BR"
                  ? "Não foi possível salvar as preferências. Você pode continuar nesta sessão, mas o primeiro acesso poderá reaparecer ao recarregar."
                  : "Preferences could not be saved. You can continue in this session, but the introduction may reappear after a reload."}
              </p>
            )}

            {onboarding.record.completed ? (
              <p role="status">
                {language === "pt-BR" ? "Núcleo preparado." : "Core ready."}{" "}
                {initialDestination === "about-me"
                  ? language === "pt-BR"
                    ? "O destino Sobre Mim foi preservado, mas o aplicativo ainda não está disponível."
                    : "The About Me destination was preserved, but the app is not available yet."
                  : language === "pt-BR"
                    ? "A área de trabalho será implementada nas próximas etapas."
                    : "The desktop will be implemented in later stages."}
              </p>
            ) : (
              <OnboardingScreen
                record={onboarding.record}
                onChange={updateOnboarding}
                onAdvance={advance}
                onSkip={skip}
              />
            )}
          </>
        )}
      </section>
    </main>
  );
}
