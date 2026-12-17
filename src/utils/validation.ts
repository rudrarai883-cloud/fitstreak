import { ACTIVITY_TYPES, type ActivityInput } from "../types";
import { isValidCalendarDate, localDateKey } from "./dateUtils";

export type ActivityField = keyof ActivityInput;
export type ActivityErrors = Partial<Record<ActivityField, string>>;

export function validateActivity(input: ActivityInput, now = new Date()): ActivityErrors {
  const errors: ActivityErrors = {};
  const minutes = Number(input.minutes);
  const energy = Number(input.energyRating);

  if (!input.date.trim()) {
    errors.date = "Choose an activity date.";
  } else if (!isValidCalendarDate(input.date)) {
    errors.date = "Enter a valid calendar date.";
  } else if (input.date > localDateKey(now)) {
    errors.date = "Activity date cannot be in the future.";
  }

  if (!input.activityType) {
    errors.activityType = "Choose an activity type.";
  } else if (!ACTIVITY_TYPES.includes(input.activityType as (typeof ACTIVITY_TYPES)[number])) {
    errors.activityType = "Choose a valid activity type.";
  }

  if (input.minutes === "" || input.minutes === undefined) {
    errors.minutes = "Enter active minutes.";
  } else if (!Number.isInteger(minutes) || minutes <= 0) {
    errors.minutes = "Minutes must be a positive whole number.";
  }

  if (input.energyRating === "" || input.energyRating === undefined) {
    errors.energyRating = "Rate your energy after activity.";
  } else if (!Number.isInteger(energy) || energy < 1 || energy > 5) {
    errors.energyRating = "Choose an energy rating from 1 to 5.";
  }
  return errors;
}
