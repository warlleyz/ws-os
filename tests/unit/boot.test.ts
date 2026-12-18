import { describe, expect, it, vi } from "vitest";
import { createBootSession, type BootPhase } from "../../src/system/boot/boot";

describe("inicialização do ambiente", () => {
  it("avança apenas após concluir cada operação", async () => {
    const phases: BootPhase[] = [];
    const selectEnvironment = vi.fn(() => "desktop" as const);
    const loadServices = vi.fn();

    const session = createBootSession({
      selectEnvironment,
      loadServices
    });
    session.subscribe((state) => phases.push(state.phase));

    await session.start();

    expect(phases).toEqual([
      "selecting-environment",
      "loading-services",
      "ready"
    ]);
    expect(selectEnvironment).toHaveBeenCalledOnce();
    expect(loadServices).toHaveBeenCalledOnce();
    expect(session.state).toEqual({
      phase: "ready",
      environment: "desktop"
    });
  });

  it("registra uma falha sem expor sua mensagem e permite tentar novamente", async () => {
    const loadServices = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("dado privado de diagnóstico"))
      .mockResolvedValueOnce(undefined);

    const session = createBootSession({
      selectEnvironment: () => "tablet",
      loadServices
    });

    await session.start();
    expect(session.state).toEqual({
      phase: "failed",
      errorCode: "services"
    });
    expect(JSON.stringify(session.state)).not.toContain("dado privado");

    await session.start();
    expect(session.state).toEqual({
      phase: "ready",
      environment: "tablet"
    });
    expect(loadServices).toHaveBeenCalledTimes(2);
  });

  it("não inicia duas vezes enquanto uma operação está pendente", async () => {
    let finishSelection: ((environment: "mobile") => void) | undefined;
    const selectEnvironment = vi.fn(
      () =>
        new Promise<"mobile">((resolve) => {
          finishSelection = resolve;
        })
    );
    const loadServices = vi.fn();

    const session = createBootSession({
      selectEnvironment,
      loadServices
    });

    const firstStart = session.start();
    await session.start();
    expect(selectEnvironment).toHaveBeenCalledOnce();

    finishSelection?.("mobile");
    await firstStart;

    expect(session.state.phase).toBe("ready");
    expect(loadServices).toHaveBeenCalledOnce();

    await session.start();
    expect(selectEnvironment).toHaveBeenCalledOnce();
  });
});
