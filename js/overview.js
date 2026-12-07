import {
  ACTIVITIES,
  DATA_PATHS,
  MINUTES_PER_DAY,
  formatDuration,
} from "./config.js";

const width = 800;
const rowHeight = 48;
const margin = { top: 20, right: 70, bottom: 55, left: 200 };

const groupLabels = {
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

const d3 = window.d3;

/**
 * Returns the display label for an activity.
 * Accounts for differences between published BLS
 * categories and the final custom activity categories.
 */
function getActivityLabel(activity) {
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
function getGroupKey(d) {
  return `${d.dimension}|${d.group}`;
}

/**
 * Converts an internal population identifier
 * into a user-facing display label.
 */
function getGroupLabel(groupKey) {
  return (
    groupLabels[groupKey] ?? groupKey.replaceAll("|", ": ").replaceAll("_", " ")
  );
}

// Respect the user's reduced-motion preference.
const transitionDuration = window.matchMedia("(prefers-reduced-motion: reduce)")
  .matches
  ? 0
  : 500;

/**
 * Displays average daily duration and the
 * percentage of a 24-hour day for an activity.
 */
function showActivityDetails(d) {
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

/**
 * Renders or updates the overview horizontal bar chart.
 *
 * @param {Array} filteredData - Activity records for
 * the selected population group.
 * @param {number} maxHours - Shared horizontal axis maximum.
 */
function renderChart(filteredData, maxHours) {
  const height = filteredData.length * rowHeight + margin.top + margin.bottom;

  const svg = d3
    .select("#overview-chart")
    .selectAll("svg")
    .data([null])
    .join("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "group")
    .attr("aria-label", "Average daily time allocation");

  // Maintain a consistent scale across population
  // groups to support accurate visual comparisons.
  const x = d3
    .scaleLinear()
    .domain([0, maxHours])
    .range([margin.left, width - margin.right]);

  const y = d3
    .scaleBand()
    .domain(filteredData.map((d) => d.activity))
    .range([margin.top, height - margin.bottom])
    .padding(0.25);

  svg
    .selectAll(".x-axis")
    .data([null])
    .join("g")
    .attr("class", "x-axis")
    .attr("transform", `translate(0, ${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(6));

  svg
    .selectAll(".y-axis")
    .data([null])
    .join("g")
    .attr("class", "y-axis")
    .attr("transform", `translate(${margin.left}, 0)`)
    .call(d3.axisLeft(y).tickFormat(getActivityLabel));

  const bars = svg
    .selectAll(".bar")
    .data(filteredData, (d) => d.activity)
    .join(
      (enter) => enter.append("rect").attr("class", "bar").attr("width", 0),

      (update) => update,

      (exit) => exit.remove(),
    )
    .attr("x", x(0))
    .attr("y", (d) => y(d.activity))
    .attr("height", y.bandwidth())
    .attr("fill", (d) => ACTIVITIES[d.activity]?.color ?? "#969DA8")
    .attr("rx", 4)
    .attr("tabindex", 0)
    .attr(
      "aria-label",
      (d) =>
        `${getActivityLabel(d.activity)}: ` +
        formatDuration(d.avg_hours * 60) +
        ` per day, ${getGroupLabel(getGroupKey(d))}`,
    );

  bars
    .interrupt()
    .transition()
    .duration(transitionDuration)
    .attr("width", (d) => x(d.avg_hours) - x(0));

  bars
    .on("mouseenter focus", function (event, d) {
      d3.select(this).attr("opacity", 0.75);

      showActivityDetails(d);
    })

    .on("mouseleave blur", function () {
      d3.select(this).attr("opacity", 1);
    })

    .on("click", function (event, d) {
      showActivityDetails(d);
    });

  bars
    .selectAll("title")
    .data((d) => [d])
    .join("title")
    .text(
      (d) =>
        `${getActivityLabel(d.activity)}: ` +
        `${d.avg_hours.toFixed(2)} hours per day`,
    );

  const labels = svg
    .selectAll(".value-label")
    .data(filteredData, (d) => d.activity)
    .join(
      (enter) =>
        enter
          .append("text")
          .attr("class", "value-label")
          .attr("x", x(0) + 8),

      (update) => update,

      (exit) => exit.remove(),
    )
    .attr("y", (d) => y(d.activity) + y.bandwidth() / 2)
    .attr("dy", "0.35em")
    .text((d) => `${d.avg_hours.toFixed(2)}h`);

  labels
    .interrupt()
    .transition()
    .duration(transitionDuration)
    .attr("x", (d) => x(d.avg_hours) + 8);

  svg
    .selectAll(".axis-title")
    .data([null])
    .join("text")
    .attr("class", "axis-title")
    .attr("x", (margin.left + width - margin.right) / 2)
    .attr("y", height - 8)
    .attr("text-anchor", "middle")
    .attr("fill", "currentColor")
    .attr("font-size", 13)
    .text("Average hours per day");
}

/**
 * Loads and validates the overview dataset,
 * generates demographic options, and initializes
 * the interactive visualization.
 */
async function initOverview() {
  const data = await d3.csv(DATA_PATHS.overview, (d) => ({
    ...d,
    avg_hours: d.avg_hours?.trim() ? Number(d.avg_hours) : NaN,
  }));

  const validData = data.filter(
    (d) =>
      Number.isFinite(d.avg_hours) && d.avg_hours >= 0 && d.avg_hours <= 24,
  );

  if (validData.length === 0) {
    throw new Error("No valid overview data found.");
  }

  const maxHours = Math.max(
    12,
    Math.ceil(d3.max(validData, (d) => d.avg_hours)),
  );

  const groups = Array.from(new Set(validData.map(getGroupKey)));

  const filter = d3.select("#overview-filter");

  filter
    .selectAll("option")
    .data(groups)
    .join("option")
    .attr("value", (d) => d)
    .text(getGroupLabel);

  function updateOverview(groupKey) {
    const filteredData = validData.filter((d) => getGroupKey(d) === groupKey);

    renderChart(filteredData, maxHours);

    d3.select("#overview-details").text(
      "Hover over, tap, or focus on a bar to explore its details.",
    );
  }

  filter.on("change", function () {
    updateOverview(this.value);
  });

  const initialGroup = groups.includes("overall|all")
    ? "overall|all"
    : groups[0];

  filter.property("value", initialGroup);

  updateOverview(initialGroup);
}

initOverview().catch((error) => {
  console.error("Error loading overview:", error);

  d3.select("#overview-chart")
    .append("p")
    .text("Unable to load the overview visualization.");
});
