import { describe, expect, it } from "vitest";
import {
  createModuleRegistry,
  type ModuleRegistration
} from "../../src/system/registry";
import type { ModuleServices } from "../../src/system/services/contract";

function createServices(counter: { subscriptions: number }): ModuleServices {
  return {
    navigation: { open() {} },
    notifications: { publish() {} },
    events: {
      subscribe() {
        counter.subscriptions++;
        let active = true;
        return () => {
          if (!active) return;
          active = false;
          counter.subscriptions--;
        };
      }
    }
  };
}

function createRegistration(
  load: ModuleRegistration["load"]
): ModuleRegistration {
  return {
    id: "TEST-01",
    kind: "application",
    title: "Módulo de prova",
    capabilities: ["events"],
    load
  };
}

describe("contrato de módulos", () => {
  it("carrega sob demanda e libera assinaturas no ciclo de vida", async () => {
    const registry = createModuleRegistry();
    const counter = { subscriptions: 0, loads: 0, disposals: 0 };
    registry.register(
      createRegistration(async () => {
        counter.loads++;
        const { createProbeFactory } = await import("../fixtures/probe-module");
        return createProbeFactory(() => counter.disposals++);
      })
    );

    expect(counter.loads).toBe(0);
    const session = await registry.create(
      "TEST-01",
      { kind: "visitor" },
      { async assertAllowed() {} },
      createServices(counter)
    );
    expect(counter.loads).toBe(1);
    expect(session.status).toBe("created");

    await session.start();
    expect(session.status).toBe("active");
    expect(counter.subscriptions).toBe(1);

    await session.suspend();
    expect(session.status).toBe("suspended");
    expect(counter.subscriptions).toBe(0);

    await session.resume();
    expect(counter.subscriptions).toBe(1);

    await session.dispose();
    await session.dispose();
    expect(session.status).toBe("disposed");
    expect(counter.subscriptions).toBe(0);
    expect(counter.disposals).toBe(1);
  });

  it("recusa acesso antes de carregar o módulo", async () => {
    const registry = createModuleRegistry();
    let loads = 0;
    registry.register(
      createRegistration(async () => {
        loads++;
        const { createProbeFactory } = await import("../fixtures/probe-module");
        return createProbeFactory(() => {});
      })
    );

    await expect(
      registry.create(
        "TEST-01",
        { kind: "visitor" },
        {
          async assertAllowed() {
            throw new Error("Acesso negado");
          }
        },
        createServices({ subscriptions: 0 })
      )
    ).rejects.toThrow("Acesso negado");
    expect(loads).toBe(0);
  });

  it("recusa identificadores duplicados", () => {
    const registry = createModuleRegistry();
    const registration = createRegistration(async () => {
      const { createProbeFactory } = await import("../fixtures/probe-module");
      return createProbeFactory(() => {});
    });

    registry.register(registration);
    expect(() => registry.register(registration)).toThrow("Módulo duplicado");
  });

  it("descarta uma instância que falha sem impedir outra abertura", async () => {
    const registry = createModuleRegistry();
    let disposals = 0;
    registry.register(
      createRegistration(async () => ({
        create() {
          return {
            initialize() {},
            activate() {
              throw new Error("Falha de ativação");
            },
            suspend() {},
            resume() {},
            dispose() {
              disposals++;
            }
          };
        }
      }))
    );

    const authorization = { async assertAllowed() {} };
    const services = createServices({ subscriptions: 0 });
    const failed = await registry.create(
      "TEST-01",
      { kind: "visitor" },
      authorization,
      services
    );
    await expect(failed.start()).rejects.toThrow("Falha de ativação");
    expect(failed.status).toBe("failed");
    expect(disposals).toBe(1);

    const next = await registry.create(
      "TEST-01",
      { kind: "visitor" },
      authorization,
      services
    );
    await expect(next.start()).rejects.toThrow("Falha de ativação");
    expect(disposals).toBe(2);
  });
});
