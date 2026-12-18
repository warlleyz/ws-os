import type { ModuleRuntime } from "../lifecycle/contract";

export type ModuleKind = "application" | "widget";

export interface ModuleFactory {
  create(): ModuleRuntime;
}

export interface ModuleRegistration {
  id: string;
  kind: ModuleKind;
  title: string;
  capabilities: readonly string[];
  load(): Promise<ModuleFactory>;
}
