export const ACTIVITIES = {
  sleeping: {
      label: "Sleeping",
      color: "#7888C5"
  },
  working: {
      label: "Work and related activities",
      color: "#D6A14E"
  },
  education: {
      label: "Education",
      color: "#508CBF"
  },
  leisure: {
      label: "Leisure and socializing",
      color: "#63A78C"
  },
  household: {
      label: "Household activities",
      color: "#B583AA"
  },
  eating: {
      label: "Eating and drinking",
      color: "#D58D70"
  },
  exercise: {
      label: "Exercise and sports",
      color: "#3C9EA4"
  },
  caregiving: {
      label: "Caregiving",
      color: "#CF7089"
  },
  travel: {
      label: "Travel",
      color: "#8D7866"
  },
  personal_care: {
      label: "Personal care",
      color: "#AAA0CA"
  },
  other: {
      label: "Other activities",
      color: "#969DA8"
  }
};

export const DEMOGRAPHICS = {
  overall: {
      label: "Overall population",
      groups: ["all"]
  },
  age: {
      label: "Age group",
      groups: ["15-24", "25-34", "35-44", "45-64", "65+"]
  },
  sex: {
      label: "Sex",
      groups: ["male", "female"]
  },
  employment: {
      label: "Employment status",
      groups: ["employed", "unemployed", "not_in_labor_force"]
  },
  day_type: {
      label: "Day type",
      groups: ["weekday", "weekend"]
  }
};

export const DATA_PATHS = {
  overview: "data/processed/overview_initial.csv",
  dailySummary: "data/processed/daily_summary.csv",
  timeDistribution: "data/processed/time_distribution.csv"
};

export const MINUTES_PER_DAY = 1440;

export function formatDuration(minutes) {
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const remainingMinutes = rounded % 60;

  return `${hours}h ${remainingMinutes}m`;
}