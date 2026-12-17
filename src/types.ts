export const ACTIVITY_TYPES = [
  "Walking",
  "Running",
  "Cycling",
  "Sports",
  "Dancing",
  "Yoga",
  "Workout",
  "Swimming",
  "Other",
] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];
export type Page =
  | "Dashboard"
  | "Add Activity"
  | "Activity History"
  | "Analytics"
  | "Goals"
  | "Achievements"
  | "Settings";

export interface Activity {
  id: string;
  date: string;
  activityType: ActivityType;
  minutes: number;
  energyRating: number;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface Preferences {
  weeklyGoal: number;
  theme: "dark" | "light";
}

export interface ActivityInput {
  date: string;
  activityType: string;
  minutes: string | number;
  energyRating: string | number;
}

export const DEFAULT_PREFERENCES: Preferences = {
  weeklyGoal: 300,
  theme: "dark",
};
