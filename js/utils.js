import {
  ACTIVITIES,
  DATA_PATHS,
  MINUTES_PER_DAY,
  formatDuration,
} from "./config.js";

export const groupLabels = {
  "overall|all": "Overall population",

  "sex|male": "Men",
  "sex|female": "Women",

  "age|15-24": "Age 15–24",
  "age|25-34": "Age 25–34",
  "age|35-44": "Age 35–44",
  "age|45-64": "Age 45–64",
  "age|65+": "Age 65+",

  "employment|employed": "Employed",
  "employment|unemployed": "Unemployed",
  "employment|not_in_labor_force": "Not in labor force",

  "day_type|weekday": "Weekdays",
  "day_type|weekend": "Weekends and holidays",
};

/**
 * Returns the display label for an activity.
 * Accounts for differences between published BLS
 * categories and the final custom activity categories.
 */
export function getActivityLabel(activity) {
  if (
    activity === "leisure" &&
    DATA_PATHS.overview.endsWith("overview_initial.csv")
  ) {
    return "Leisure and sports";
  }

  return ACTIVITIES[activity]?.label ?? activity;
}

/**
 * Combines demographic dimension and group into
 * a unique population identifier.
 */
export function getGroupKey(d) {
  return `${d.dimension}|${d.group}`;
}

/**
 * Converts an internal population identifier
 * into a user-facing display label.
 */
export function getGroupLabel(groupKey) {
  return (
    groupLabels[groupKey] ?? groupKey.replaceAll("|", ": ").replaceAll("_", " ")
  );
}

// Respect the user's reduced-motion preference.
export const transitionDuration = window.matchMedia("(prefers-reduced-motion: reduce)")
  .matches
  ? 0
  : 500;

/**
 * Displays average daily duration and the
 * percentage of a 24-hour day for an activity.
 */
export function showActivityDetails(d) {
  const averageMinutes = d.avg_hours * 60;

  const percentage = (averageMinutes / MINUTES_PER_DAY) * 100;

  const duration = formatDuration(averageMinutes);

  const activityLabel = getActivityLabel(d.activity);

  const populationLabel = getGroupLabel(getGroupKey(d));

  d3.select("#overview-details").text(
    `${activityLabel} — ${populationLabel}: ` +
      `${duration} per day ` +
      `(${percentage.toFixed(1)}% of the day).`,
  );
}
