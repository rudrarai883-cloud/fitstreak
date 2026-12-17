import { DEFAULT_PREFERENCES, type Activity, type Preferences } from "../types";
import { isValidCalendarDate } from "./dateUtils";
import { ACTIVITY_TYPES } from "../types";

const ACTIVITIES_KEY = "fitstreak.activities.v1";
const PREFERENCES_KEY = "fitstreak.preferences.v1";

export function loadActivities(): Activity[] {
  try {
    const raw = localStorage.getItem(ACTIVITIES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("Stored activities are not a list.");
    return parsed.filter(isActivity);
  } catch (error) {
    console.warn("FitStreak could not read saved activities; starting with an empty list.", error);
    return [];
  }
}

function isActivity(value: unknown): value is Activity {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Partial<Activity>;
  return (
    typeof entry.id === "string" &&
    typeof entry.date === "string" &&
    isValidCalendarDate(entry.date) &&
    ACTIVITY_TYPES.includes(entry.activityType as (typeof ACTIVITY_TYPES)[number]) &&
    typeof entry.minutes === "number" &&
    Number.isInteger(entry.minutes) &&
    entry.minutes > 0 &&
    typeof entry.energyRating === "number" &&
    entry.energyRating >= 1 &&
    entry.energyRating <= 5 &&
    typeof entry.createdAt === "string" &&
    typeof entry.updatedAt === "string"
  );
}

export function saveActivities(activities: Activity[]): void {
  localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
}

export function loadPreferences(): Preferences {
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) throw new Error("Invalid preferences.");
    const value = parsed as Partial<Preferences>;
    return {
      weeklyGoal:
        typeof value.weeklyGoal === "number" && Number.isInteger(value.weeklyGoal) && value.weeklyGoal > 0
          ? value.weeklyGoal
          : DEFAULT_PREFERENCES.weeklyGoal,
      theme: value.theme === "light" ? "light" : "dark",
    };
  } catch (error) {
    console.warn("FitStreak could not read saved preferences; using defaults.", error);
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(preferences: Preferences): void {
  localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
}

export function createId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function clearFitStreakStorage(): void {
  localStorage.removeItem(ACTIVITIES_KEY);
  localStorage.removeItem(PREFERENCES_KEY);
}
