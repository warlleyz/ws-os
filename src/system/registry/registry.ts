import type { Actor, AuthorizationService } from "../security/contract";
import type { ModuleServices } from "../services/contract";
import { createModuleSession, type ModuleSession } from "../lifecycle";
import type { ModuleRegistration } from "./contract";

export interface ModuleRegistry {
  register(registration: ModuleRegistration): void;
  get(id: string): ModuleRegistration | undefined;
  create(
    id: string,
    actor: Actor,
    authorization: AuthorizationService,
    services: ModuleServices
  ): Promise<ModuleSession>;
}

export function createModuleRegistry(): ModuleRegistry {
  const entries = new Map<string, ModuleRegistration>();

  return {
    register(registration) {
      if (!registration.id.trim() || !registration.title.trim()) {
        throw new Error("Identidade ou título do módulo inválido");
      }
      if (entries.has(registration.id)) {
        throw new Error(`Módulo duplicado: ${registration.id}`);
      }
      entries.set(registration.id, {
        ...registration,
        capabilities: [...registration.capabilities]
      });
    },
    get(id) {
      return entries.get(id);
    },
    async create(id, actor, authorization, services) {
      const registration = entries.get(id);
      if (!registration) throw new Error(`Módulo desconhecido: ${id}`);

      await authorization.assertAllowed({
        actor,
        operation: "open",
        resource: { kind: registration.kind, id }
      });

      const factory = await registration.load();
      return createModuleSession(factory.create(), services);
    }
  };
}
