import type { EnvironmentKind } from "./boot";

export function selectEnvironment(): EnvironmentKind {
  const width = window.innerWidth;
  const touchFirst = window.matchMedia("(pointer: coarse)").matches;

  if (width < 600) return "mobile";
  if (width < 1024 || (touchFirst && width < 1440)) return "tablet";
  return "desktop";
}
