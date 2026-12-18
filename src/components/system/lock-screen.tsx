"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "../ui/button";
import { TextField } from "../ui/text-field";
import {
  verifyLocalCredential,
  type LocalCredential
} from "../../system/lock/credential";
import type { Language } from "../../system/onboarding/record";
import styles from "./lock-screen.module.css";

export interface LockScreenProps {
  language: Language;
  credential: LocalCredential | null;
  onUnlock(): void;
  onRecover(): void;
}

export function LockScreen({
  language,
  credential,
  onUnlock,
  onRecover
}: LockScreenProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmRecovery, setConfirmRecovery] = useState(false);
  const portuguese = language === "pt-BR";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    inputRef.current?.focus();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    if (!credential) {
      onUnlock();
      return;
    }

    setBusy(true);
    setError("");
    try {
      const valid = await verifyLocalCredential(password, credential);
      setPassword("");
      if (valid) {
        onUnlock();
      } else {
        setError(
          portuguese ? "Senha local incorreta." : "Incorrect local password."
        );
        inputRef.current?.focus();
      }
    } catch {
      setPassword("");
      setError(
        portuguese
          ? "Não foi possível verificar a senha local."
          : "The local password could not be verified."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="lock-title"
      onCancel={(event) => event.preventDefault()}
    >
      <div className={styles.content}>
        <p className={styles.brand}>warlleys.dev</p>
        <h2 id="lock-title">
          {portuguese ? "Sessão bloqueada" : "Session locked"}
        </h2>
        <p>
          {portuguese
            ? "Bloqueio visual deste navegador. Não protege dados administrativos."
            : "Visual lock for this browser. It does not protect administrative data."}
        </p>

        <form onSubmit={(event) => void submit(event)} className={styles.form}>
          {credential && (
            <TextField
              ref={inputRef}
              type="password"
              label={portuguese ? "Senha local" : "Local password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="off"
              disabled={busy}
            />
          )}
          {error && <p role="alert">{error}</p>}
          <Button type="submit" variant="primary" loading={busy}>
            {portuguese ? "Entrar" : "Enter"}
          </Button>
        </form>

        {credential && !confirmRecovery && (
          <Button variant="quiet" onClick={() => setConfirmRecovery(true)}>
            {portuguese ? "Esqueci a senha local" : "Forgot local password"}
          </Button>
        )}

        {confirmRecovery && (
          <div className={styles.recovery}>
            <p>
              {portuguese
                ? "Redefinir remove apenas a senha e o bloqueio visual deste navegador. Não concede acesso administrativo."
                : "Reset removes only this browser's local password and visual lock. It does not grant administrative access."}
            </p>
            <div className={styles.actions}>
              <Button
                variant="secondary"
                onClick={() => setConfirmRecovery(false)}
              >
                {portuguese ? "Cancelar" : "Cancel"}
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setPassword("");
                  onRecover();
                }}
              >
                {portuguese ? "Redefinir bloqueio local" : "Reset local lock"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
