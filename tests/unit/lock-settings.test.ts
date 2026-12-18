import { describe, expect, it, vi } from "vitest";
import {
  LOCK_SETTINGS_KEY,
  defaultLockSettings,
  loadLockSettings,
  parseLockSettings,
  saveLockSettings
} from "../../src/system/lock/settings";

describe("configuração do bloqueio visual", () => {
  it("ativa o bloqueio sem senha quando não há preferência salva", () => {
    const storage = { getItem: vi.fn(() => null) };

    expect(loadLockSettings(storage)).toEqual({
      settings: defaultLockSettings(),
      persistenceAvailable: true
    });
    expect(storage.getItem).toHaveBeenCalledWith(LOCK_SETTINGS_KEY);
  });

  it("persiste a desativação sem inventar uma credencial", () => {
    const settings = { ...defaultLockSettings(), enabled: false };
    const storage = {
      getItem: vi.fn(() => JSON.stringify(settings)),
      setItem: vi.fn()
    };

    expect(saveLockSettings(storage, settings)).toBe(true);
    expect(loadLockSettings(storage).settings).toEqual(settings);
    expect(storage.setItem).toHaveBeenCalledWith(
      LOCK_SETTINGS_KEY,
      JSON.stringify(settings)
    );
  });

  it("não sobrescreve um registro inválido ao carregar", () => {
    expect(() =>
      parseLockSettings({
        version: 1,
        enabled: true,
        credential: { salt: "senha em texto puro" }
      })
    ).toThrow();

    const storage = {
      getItem: vi.fn(() => '{"version":2}'),
      setItem: vi.fn()
    };
    const result = loadLockSettings(storage);

    expect(result.persistenceAvailable).toBe(false);
    expect(result.settings).toEqual(defaultLockSettings());
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it("informa falha de armazenamento sem travar a configuração", () => {
    const storage = {
      getItem: vi.fn((): string | null => {
        throw new Error("leitura indisponível");
      }),
      setItem: vi.fn((): void => {
        throw new Error("gravação indisponível");
      })
    };

    expect(loadLockSettings(storage).persistenceAvailable).toBe(false);
    expect(saveLockSettings(storage, defaultLockSettings())).toBe(false);
  });
});
