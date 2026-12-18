import type { ModuleServices } from "../services/contract";

export interface ModuleRuntime {
  initialize(services: ModuleServices): void | Promise<void>;
  activate(): void | Promise<void>;
  suspend(): void | Promise<void>;
  resume(): void | Promise<void>;
  dispose(): void | Promise<void>;
}
