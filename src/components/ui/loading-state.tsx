import styles from "./status-state.module.css";

export interface LoadingStateProps {
  label?: string;
}

export function LoadingState({
  label = "Carregando conteúdo."
}: LoadingStateProps) {
  return (
    <div className={styles.state} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
