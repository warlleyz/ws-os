import type { ModuleRuntime } from "./contract";
import type { ModuleServices } from "../services/contract";

export type ModuleStatus =
  "created" | "active" | "suspended" | "failed" | "disposed";

export interface ModuleSession {
  readonly status: ModuleStatus;
  start(): Promise<void>;
  suspend(): Promise<void>;
  resume(): Promise<void>;
  dispose(): Promise<void>;
}

export function createModuleSession(
  runtime: ModuleRuntime,
  services: ModuleServices
): ModuleSession {
  let status: ModuleStatus = "created";
  let busy = false;
  let released = false;

  async function release(): Promise<void> {
    if (released) return;
    released = true;
    await runtime.dispose();
  }

  async function transition(
    expected: ModuleStatus,
    next: ModuleStatus,
    action: () => void | Promise<void>
  ): Promise<void> {
    if (busy || status !== expected) {
      throw new Error(`Transição inválida: ${status} → ${next}`);
    }

    busy = true;
    try {
      await action();
      status = next;
    } catch (error) {
      status = "failed";
      try {
        await release();
      } catch (cleanupError) {
        throw new AggregateError(
          [error, cleanupError],
          "Falha no módulo e no descarte"
        );
      }
      throw error;
    } finally {
      busy = false;
    }
  }

  return {
    get status() {
      return status;
    },
    start() {
      return transition("created", "active", async () => {
        await runtime.initialize(services);
        await runtime.activate();
      });
    },
    suspend() {
      return transition("active", "suspended", () => runtime.suspend());
    },
    resume() {
      return transition("suspended", "active", () => runtime.resume());
    },
    async dispose() {
      if (status === "disposed") return;
      if (busy) throw new Error("Módulo ocupado");
      busy = true;
      status = "disposed";
      try {
        await release();
      } finally {
        busy = false;
      }
    }
  };
}
