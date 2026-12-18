import type { ModuleFactory } from "../../src/system/registry";
import type { ModuleServices } from "../../src/system/services/contract";

export function createProbeFactory(onDispose: () => void): ModuleFactory {
  return {
    create() {
      let services: ModuleServices;
      let unsubscribe: (() => void) | undefined;

      return {
        initialize(context) {
          services = context;
        },
        activate() {
          unsubscribe = services.events.subscribe("probe", () => {});
        },
        suspend() {
          unsubscribe?.();
          unsubscribe = undefined;
        },
        resume() {
          unsubscribe = services.events.subscribe("probe", () => {});
        },
        dispose() {
          unsubscribe?.();
          unsubscribe = undefined;
          onDispose();
        }
      };
    }
  };
}
