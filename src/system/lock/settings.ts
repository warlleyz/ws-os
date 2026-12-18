import { parseLocalCredential, type LocalCredential } from "./credential";

export const LOCK_SETTINGS_KEY = "ws-os:lock:v1";

export interface LockSettings {
  version: 1;
  enabled: boolean;
  credential: LocalCredential | null;
}

export interface LockLoadResult {
  settings: LockSettings;
  persistenceAvailable: boolean;
}

export function defaultLockSettings(): LockSettings {
  return {
    version: 1,
    enabled: true,
    credential: null
  };
}

export function parseLockSettings(value: unknown): LockSettings {
  if (!value || typeof value !== "object") {
    throw new Error("Configuração de bloqueio inválida");
  }

  const candidate = value as Record<string, unknown>;
  if (
    candidate.version !== 1 ||
    typeof candidate.enabled !== "boolean" ||
    !("credential" in candidate)
  ) {
    throw new Error("Versão de bloqueio incompatível");
  }

  return {
    version: 1,
    enabled: candidate.enabled,
    credential:
      candidate.credential === null
        ? null
        : parseLocalCredential(candidate.credential)
  };
}

export function loadLockSettings(
  storage: Pick<Storage, "getItem">
): LockLoadResult {
  try {
    const raw = storage.getItem(LOCK_SETTINGS_KEY);
    return {
      settings: raw
        ? parseLockSettings(JSON.parse(raw) as unknown)
        : defaultLockSettings(),
      persistenceAvailable: true
    };
  } catch {
    return {
      settings: defaultLockSettings(),
      persistenceAvailable: false
    };
  }
}

export function saveLockSettings(
  storage: Pick<Storage, "setItem">,
  settings: LockSettings
): boolean {
  try {
    storage.setItem(
      LOCK_SETTINGS_KEY,
      JSON.stringify(parseLockSettings(settings))
    );
    return true;
  } catch {
    return false;
  }
}
