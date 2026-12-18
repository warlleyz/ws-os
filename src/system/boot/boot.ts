export type BootPhase =
  "idle" | "selecting-environment" | "loading-services" | "ready" | "failed";

export type EnvironmentKind = "mobile" | "tablet" | "desktop";

export interface BootState {
  phase: BootPhase;
  environment?: EnvironmentKind;
  errorCode?: "environment" | "services";
}

export interface BootDependencies {
  selectEnvironment(): EnvironmentKind | Promise<EnvironmentKind>;
  loadServices(): void | Promise<void>;
}

export interface BootSession {
  readonly state: BootState;
  start(): Promise<void>;
  subscribe(listener: (state: BootState) => void): () => void;
}

export function createBootSession(dependencies: BootDependencies): BootSession {
  let state: BootState = { phase: "idle" };
  let running = false;
  const listeners = new Set<(state: BootState) => void>();

  function update(next: BootState): void {
    state = next;
    for (const listener of listeners) listener(state);
  }

  return {
    get state() {
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async start() {
      if (running || state.phase === "ready") return;
      running = true;

      try {
        update({ phase: "selecting-environment" });
        const environment = await dependencies.selectEnvironment();

        update({ phase: "loading-services", environment });
        await dependencies.loadServices();

        update({ phase: "ready", environment });
      } catch {
        const errorCode =
          state.phase === "selecting-environment" ? "environment" : "services";
        update({ phase: "failed", errorCode });
      } finally {
        running = false;
      }
    }
  };
}
