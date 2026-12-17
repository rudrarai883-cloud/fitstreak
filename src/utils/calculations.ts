import type { Activity, ActivityType } from "../types";
import { getLastSevenDateKeys, localDateKey, shiftDate } from "./dateUtils";

export function getWeeklyActivities(activities: Activity[], now = new Date()): Activity[] {
  const keys = new Set(getLastSevenDateKeys(now));
  return activities.filter(
    (activity) => keys.has(activity.date) && activity.date <= localDateKey(now),
  );
}

export function getWeeklyStats(activities: Activity[], now = new Date()) {
  const week = getWeeklyActivities(activities, now);
  const activeDates = new Set(week.map((activity) => activity.date));
  const minutes = week.reduce((total, activity) => total + activity.minutes, 0);
  return {
    activities: week,
    minutes,
    activeDays: activeDates.size,
    averageMinutesPerActiveDay: activeDates.size ? Math.round(minutes / activeDates.size) : 0,
    daily: getLastSevenDateKeys(now).map((date) => ({
      date,
      label: new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(
        new Date(`${date}T12:00:00`),
      ),
      minutes: week
        .filter((activity) => activity.date === date)
        .reduce((total, activity) => total + activity.minutes, 0),
    })),
  };
}

export function getCategoryTotals(activities: Activity[]): { name: ActivityType; minutes: number }[] {
  const totals = new Map<ActivityType, number>();
  activities.forEach(({ activityType, minutes }) => {
    totals.set(activityType, (totals.get(activityType) ?? 0) + minutes);
  });
  return [...totals.entries()]
    .map(([name, minutes]) => ({ name, minutes }))
    .sort((a, b) => b.minutes - a.minutes);
}

export function getCurrentStreak(activities: Activity[], now = new Date()): number {
  const active = new Set(activities.map((activity) => activity.date));
  let cursor = active.has(localDateKey(now)) ? new Date(now) : shiftDate(now, -1);
  let streak = 0;
  while (active.has(localDateKey(cursor))) {
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

export function getLongestStreak(activities: Activity[]): number {
  const dates = [...new Set(activities.map(({ date }) => date))].sort();
  let longest = 0;
  let current = 0;
  let previous: string | undefined;
  for (const key of dates) {
    const consecutive = previous ? localDateKey(shiftDate(new Date(`${previous}T12:00:00`), 1)) === key : false;
    current = consecutive ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = key;
  }
  return longest;
}

export function getAlerts(activities: Activity[], goal: number, now = new Date()): string[] {
  const weekly = getWeeklyStats(activities, now);
  const recentThree = [1, 2, 3].map((daysAgo) =>
    localDateKey(shiftDate(now, -daysAgo)),
  );
  const allDates = new Set(activities.map(({ date }) => date));
  const alerts: string[] = [];

  if (recentThree.every((date) => !allDates.has(date))) {
    alerts.push("No activity logged for 3 days. Time to move!");
  }
  if (weekly.minutes >= goal) {
    alerts.push("Congratulations! You've reached your weekly activity goal!");
  } else {
    alerts.push(`You're ${goal - weekly.minutes} minutes short of this week's goal.`);
  }
  if (weekly.activeDays >= 3) {
    alerts.push(`Great consistency — you've been active on ${weekly.activeDays} days this week.`);
  }
  return alerts;
}

export function getCoachTip(activities: Activity[], goal: number, now = new Date()): string {
  const weekly = getWeeklyStats(activities, now);
  if (weekly.minutes >= goal) return "You've reached your weekly goal. Great consistency!";
  if (weekly.activeDays > 0 && weekly.activeDays < 3) {
    return "You've been active on fewer days this week. Try adding a short walk to your routine.";
  }
  const favorite = getCategoryTotals(activities)[0];
  if (favorite) return `${favorite.name} is your most frequently logged activity. Keep it up!`;
  return "A short walk is a great way to start building your movement habit.";
}
