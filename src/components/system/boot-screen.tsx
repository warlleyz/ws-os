"use client";

import { useEffect, useRef, useState } from "react";
import { ErrorState } from "../ui/error-state";
import { LoadingState } from "../ui/loading-state";
import {
  createBootSession,
  type BootSession,
  type BootState
} from "../../system/boot/boot";
import { selectEnvironment } from "../../system/boot/select-environment";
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
  const [state, setState] = useState<BootState>({ phase: "idle" });

  useEffect(() => {
    const session = createBootSession({
      selectEnvironment,
      loadServices: () => {
        registryRef.current = createModuleRegistry();
      }
    });
    sessionRef.current = session;

    const unsubscribe = session.subscribe(setState);
    void session.start();

    return () => {
      unsubscribe();
      sessionRef.current = null;
      registryRef.current = null;
    };
  }, []);

  return (
    <main className={styles.page}>
      <section className={styles.panel} aria-labelledby="boot-title">
        <p className={styles.label}>
          warlleys.dev / {initialDestination ?? "os"}
        </p>
        <h1 id="boot-title">Ambiente virtual</h1>

        {state.phase === "failed" ? (
          <ErrorState
            message="A inicialização falhou. Verifique o navegador e tente novamente."
            onRetry={() => void sessionRef.current?.start()}
          />
        ) : state.phase === "ready" ? (
          <p role="status">
            {phaseLabels.ready}. Ambiente selecionado:{" "}
            {state.environment === "mobile"
              ? "Mobile"
              : state.environment === "tablet"
                ? "Tablet"
                : "Desktop"}
            .
            {initialDestination === "about-me" ? (
              <>
                {" "}
                O destino Sobre Mim foi preservado, mas o aplicativo ainda não
                está disponível.
              </>
            ) : (
              " A área de trabalho será implementada nas próximas etapas."
            )}
          </p>
        ) : (
          <LoadingState label={phaseLabels[state.phase]} />
        )}

        {state.phase === "failed" && (
          <p className={styles.diagnostic}>
            Código de diagnóstico: {state.errorCode}.
          </p>
        )}
      </section>
    </main>
  );
}
