"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../ui/button";
import { TextField } from "../ui/text-field";
import { createLocalCredential } from "../../system/lock/credential";
import type { LockSettings } from "../../system/lock/settings";
import type { Language } from "../../system/onboarding/record";
import styles from "./lock-settings.module.css";

export interface LockSettingsProps {
  language: Language;
  settings: LockSettings;
  onChange(settings: LockSettings): void;
  onLock(): void;
}

export function LockSettingsPanel({
  language,
  settings,
  onChange,
  onLock
}: LockSettingsProps) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const portuguese = language === "pt-BR";

  async function setLocalPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError("");
    try {
      const credential = await createLocalCredential(password);
      onChange({ ...settings, credential });
      setPassword("");
    } catch {
      setError(
        portuguese
          ? "Use uma senha local de 8 a 128 caracteres."
          : "Use a local password of 8 to 128 characters."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="lock-settings-title">
      <h2 id="lock-settings-title">
        {portuguese ? "Bloqueio local" : "Local lock"}
      </h2>
      <p>
        {portuguese
          ? "Proteção visual deste navegador. Não substitui o acesso administrativo."
          : "Visual protection for this browser. It does not replace administrative access."}
      </p>

      <label className={styles.toggle}>
        <input
          type="checkbox"
          checked={settings.enabled}
          onChange={(event) =>
            onChange({ ...settings, enabled: event.target.checked })
          }
        />
        {portuguese ? "Bloquear nos próximos acessos" : "Lock on future visits"}
      </label>

      <form
        onSubmit={(event) => void setLocalPassword(event)}
        className={styles.form}
      >
        <TextField
          type="password"
          label={portuguese ? "Nova senha local" : "New local password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          disabled={busy}
        />
        {error && <p role="alert">{error}</p>}
        <Button type="submit" loading={busy} variant="secondary">
          {portuguese ? "Salvar senha local" : "Save local password"}
        </Button>
      </form>

      {settings.credential && !confirmRemoval && (
        <Button variant="quiet" onClick={() => setConfirmRemoval(true)}>
          {portuguese ? "Remover senha local" : "Remove local password"}
        </Button>
      )}

      {confirmRemoval && (
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => setConfirmRemoval(false)}>
            {portuguese ? "Cancelar" : "Cancel"}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onChange({ ...settings, credential: null });
              setConfirmRemoval(false);
            }}
          >
            {portuguese ? "Confirmar remoção" : "Confirm removal"}
          </Button>
        </div>
      )}

      {settings.enabled && (
        <Button variant="primary" onClick={onLock}>
          {portuguese ? "Bloquear agora" : "Lock now"}
        </Button>
      )}
    </section>
  );
}
