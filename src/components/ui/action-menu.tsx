"use client";

import { useId, useRef } from "react";
import styles from "./action-menu.module.css";

export interface ActionMenuItem {
  id: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

export interface ActionMenuProps {
  label: string;
  items: readonly ActionMenuItem[];
}

export function ActionMenu({ label, items }: ActionMenuProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const listId = useId();

  return (
    <details ref={detailsRef} className={styles.menu}>
      <summary className={styles.trigger} aria-controls={listId}>
        {label}
      </summary>
      <div id={listId} className={styles.list}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles.item}
            disabled={item.disabled}
            onClick={() => {
              const details = detailsRef.current;
              details?.removeAttribute("open");
              details?.querySelector("summary")?.focus();
              item.onSelect();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </details>
  );
}
