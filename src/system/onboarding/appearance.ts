import type { OnboardingRecord } from "./record";

export function applyAppearance(record: OnboardingRecord): void {
  const root = document.documentElement;

  root.lang = record.language;
  if (record.theme === "system") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", record.theme);
  }

  if (record.reducedMotion) {
    root.setAttribute("data-reduced-motion", "true");
  } else {
    root.removeAttribute("data-reduced-motion");
  }

  root.style.setProperty("--text-scale", String(record.textScale));
}
