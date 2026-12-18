"use client";

import { useEffect, useRef, useState } from "react";
import { ErrorState } from "../ui/error-state";
import { LoadingState } from "../ui/loading-state";
import { LockScreen } from "./lock-screen";
import { LockSettingsPanel } from "./lock-settings";
import { OnboardingScreen } from "./onboarding-screen";
import {
  createBootSession,
  type BootSession,
  type BootState
} from "../../system/boot/boot";
import { selectEnvironment } from "../../system/boot/select-environment";
import {
  defaultLockSettings,
  loadLockSettings,
  saveLockSettings,
  type LockLoadResult,
  type LockSettings
} from "../../system/lock/settings";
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
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<BootState>({ phase: "idle" });
  const [onboarding, setOnboarding] = useState<OnboardingLoadResult | null>(
    null
  );
  const [lock, setLock] = useState<LockLoadResult | null>(null);
  const [locked, setLocked] = useState(false);
  useEffect(() => {
    if (locked || !previousFocusRef.current) return;

    previousFocusRef.current.focus();
    previousFocusRef.current = null;
  }, [locked]);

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

      let onboardingResult: OnboardingLoadResult;
      let lockResult: LockLoadResult;

      try {
        storageRef.current = window.localStorage;
        onboardingResult = loadOnboarding(
          storageRef.current,
          navigator.language
        );
        lockResult = loadLockSettings(storageRef.current);
      } catch {
        onboardingResult = {
          record: createOnboardingRecord(navigator.language),
          persistenceAvailable: false
        };
        lockResult = {
          settings: defaultLockSettings(),
          persistenceAvailable: false
        };
      }

      applyAppearance(onboardingResult.record);
      setOnboarding(onboardingResult);
      setLock(lockResult);
      setLocked(
        onboardingResult.record.completed && lockResult.settings.enabled
      );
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

    setOnboarding({ record, persistenceAvailable: saved });
  }

  function updateLock(settings: LockSettings): void {
    const saved =
      Boolean(lock?.persistenceAvailable && storageRef.current) &&
      saveLockSettings(storageRef.current!, settings);

    setLock({ settings, persistenceAvailable: saved });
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

  function recoverLock(): void {
    if (!lock) return;
    updateLock({
      ...lock.settings,
      enabled: false,
      credential: null
    });
    setLocked(false);
  }

  const language = onboarding?.record.language ?? "pt-BR";

  return (
    <main className={styles.page}>
      <section
        className={styles.panel}
        aria-labelledby="boot-title"
        inert={locked}
      >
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
              <>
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

                {lock && (
                  <>
                    {!lock.persistenceAvailable && (
                      <p role="alert" className={styles.diagnostic}>
                        {language === "pt-BR"
                          ? "Não foi possível salvar o bloqueio local neste navegador."
                          : "The local lock could not be saved in this browser."}
                      </p>
                    )}
                    <LockSettingsPanel
                      language={language}
                      settings={lock.settings}
                      onChange={updateLock}
                      onLock={() => {
                        previousFocusRef.current =
                          document.activeElement instanceof HTMLElement
                            ? document.activeElement
                            : null;
                        setLocked(true);
                      }}
                    />
                  </>
                )}
              </>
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

      {locked && lock && (
        <LockScreen
          language={language}
          credential={lock.settings.credential}
          onUnlock={() => setLocked(false)}
          onRecover={recoverLock}
        />
      )}
    </main>
  );
}
