import { describe, expect, it, vi } from "vitest";
import {
  ONBOARDING_KEY,
  createOnboardingRecord,
  parseOnboardingRecord,
  selectLanguage
} from "../../src/system/onboarding/record";
import {
  loadOnboarding,
  saveOnboarding
} from "../../src/system/onboarding/storage";

describe("registro de primeiro acesso", () => {
  it("seleciona apenas idiomas disponíveis", () => {
    expect(selectLanguage("pt-PT")).toBe("pt-BR");
    expect(selectLanguage("en-US")).toBe("en");
    expect(selectLanguage("fr-FR")).toBe("en");
  });

  it("inicia sem conclusão quando não há registro", () => {
    const getItem = vi.fn(() => null);

    const result = loadOnboarding({ getItem }, "pt-BR");

    expect(getItem).toHaveBeenCalledWith(ONBOARDING_KEY);
    expect(result).toEqual({
      record: createOnboardingRecord("pt-BR"),
      persistenceAvailable: true
    });
  });

  it("reconhece uma visita concluída sem repetir o tutorial", () => {
    const record = {
      ...createOnboardingRecord("en-US"),
      completed: true,
      step: "tutorial" as const
    };
    const storage = {
      getItem: vi.fn(() => JSON.stringify(record)),
      setItem: vi.fn()
    };

    expect(saveOnboarding(storage, record)).toBe(true);
    expect(storage.setItem).toHaveBeenCalledWith(
      ONBOARDING_KEY,
      JSON.stringify(record)
    );
    expect(loadOnboarding(storage, "pt-BR")).toEqual({
      record,
      persistenceAvailable: true
    });
  });

  it("rejeita tipos inválidos e conserva o registro existente", () => {
    expect(() =>
      parseOnboardingRecord({
        ...createOnboardingRecord("pt-BR"),
        textScale: "1.25"
      })
    ).toThrow();

    expect(() =>
      parseOnboardingRecord({
        ...createOnboardingRecord("pt-BR"),
        completed: true
      })
    ).toThrow();

    const storage = {
      getItem: vi.fn(() => '{"version":2}'),
      setItem: vi.fn()
    };
    const result = loadOnboarding(storage, "pt-BR");

    expect(result.persistenceAvailable).toBe(false);
    expect(result.record.completed).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it("permite continuar em memória quando o armazenamento falha", () => {
    const storage = {
      getItem: vi.fn((): string | null => {
        throw new Error("leitura bloqueada");
      }),
      setItem: vi.fn((): void => {
        throw new Error("gravação bloqueada");
      })
    };
    const record = createOnboardingRecord("en-US");

    expect(loadOnboarding(storage, "en-US")).toEqual({
      record,
      persistenceAvailable: false
    });
    expect(saveOnboarding(storage, record)).toBe(false);
  });
});
