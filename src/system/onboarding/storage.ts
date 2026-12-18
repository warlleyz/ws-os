import {
  ONBOARDING_KEY,
  createOnboardingRecord,
  parseOnboardingRecord,
  type OnboardingRecord
} from "./record";

export interface OnboardingLoadResult {
  record: OnboardingRecord;
  persistenceAvailable: boolean;
}

export function loadOnboarding(
  storage: Pick<Storage, "getItem">,
  browserLanguage: string
): OnboardingLoadResult {
  try {
    const raw = storage.getItem(ONBOARDING_KEY);
    return {
      record: raw
        ? parseOnboardingRecord(JSON.parse(raw) as unknown)
        : createOnboardingRecord(browserLanguage),
      persistenceAvailable: true
    };
  } catch {
    return {
      record: createOnboardingRecord(browserLanguage),
      persistenceAvailable: false
    };
  }
}

export function saveOnboarding(
  storage: Pick<Storage, "setItem">,
  record: OnboardingRecord
): boolean {
  try {
    storage.setItem(ONBOARDING_KEY, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}
