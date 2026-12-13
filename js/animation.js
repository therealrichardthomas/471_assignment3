import {
  ACTIVITIES,
  DATA_PATHS,
  MINUTES_PER_DAY,
  formatDuration,
} from "./config.js";

import {
  groupLabels,
  getActivityLabel,
  getGroupKey,
  getGroupLabel,
  transitionDuration,
  showActivityDetails
} from "./utils.js";

const width = 800;
const height = 120;
const barX = 20;
const barWidth = width - barX * 2;
const barY = 26;
const barHeight = 32;
let dynamicTransitionDuration = transitionDuration // Set to global transition duration for now. Speed up for animation so it doesn't take forever.

const activitiesList = [
  "sleeping",
  "leisure",
  "working",
  "household",
  "eating",
  "travel",
  "personal_care",
  "caregiving",
  "education",
  "exercise",
  "other",
];

// Colors used to animate the slider from midnight through noon and back.
const midnightColor = "#14264f";
const noonColor = "#87c8ec";
const moonColor = "#f4edb8";
const sunColor = "#ffd629";
const d3 = window.d3;

/**
 * Formats minutes since midnight as a 12-hour clock time.
 *
 * @param {number} minutesAfterMidnight - Minutes in the range 0–1440.
 * @returns {string} A time such as "12:00 AM".
 */
function formatClockTime(minutesAfterMidnight) {
  const minutes = minutesAfterMidnight % MINUTES_PER_DAY;
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const hour12 = hour % 12 || 12;
  const period = hour < 12 ? "AM" : "PM";

  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

/**
 * Linearly interpolates between two colors in hex format.
 *
 * @param {string} start - Starting color in #RRGGBB format.
 * @param {string} end - Ending color in #RRGGBB format.
 * @param {number} amount - Interpolation amount from 0 to 1.
 * @returns {string} The interpolated color in #RRGGBB format.
 */
function interpolateColor(start, end, amount) {
  const startChannels = start.match(/[A-Fa-f0-9]{2}/g).map((value) => parseInt(value, 16));
  const endChannels = end.match(/[A-Fa-f0-9]{2}/g).map((value) => parseInt(value, 16));
  const channels = startChannels.map((channel, index) =>
    Math.round(channel + (endChannels[index] - channel) * amount),
  );

  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Checks if the time data passed in is empty.
 *
 * @param {Array<{minute: number, activity: string, percentage: number}>} data
 *   Records for the selected population group.
 */
function isDataEmpty(data) {
  const total = data.reduce((sum, row) => sum + row.percentage, 0);
  return (total === 0)
}

/**
 * Renders or updates the animated visualization.
 *
 * @param {Array<{minute: number, activity: string, percentage: number}>} groupData
 *   Records for the selected population group.
 * @param {number} dayMinute - Slider time, in minutes since midnight.
 * @param {string} groupKey - Identifier for the selected population group.
 */
function renderChart(groupData, dayMinute, groupKey) {
  const dataMinute =
    (dayMinute - 4 * 60 + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const timeData = groupData.filter((d) => d.minute === dataMinute);
  const values = Object.fromEntries(activitiesList.map((activity) => [activity, 0]));

  timeData.forEach((d) => {
    values[d.activity] += d.percentage;
  });
  
  const stackedData = d3.stack().keys(activitiesList)([values]);
  
  if (isDataEmpty(timeData)) {
    d3.select("#animation-null-data-blocker")
      .attr("class", "placeholder")
      .style("pointer-events", "auto")
      .text(
        "No data for this selection."
      );
    return;
  } else {
    d3.select("#animation-null-data-blocker")
      .classed("placeholder", false)
      .style("pointer-events", "none")
      .text(
        ""
      );
  }

  const svg = d3
    .select("#animation-chart")
    .selectAll("svg")
    .data([null])
    .join("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "group")
    .attr(
      "aria-label",
      `Activities for ${getGroupLabel(groupKey)} at ${formatClockTime(dayMinute)}`,
    );
  const x = d3.scaleLinear().domain([0, 1]).range([barX, barX + barWidth]);

  svg
    .selectAll(".animation-bar")
    .data([null])
    .join("rect")
    .attr("class", "animation-bar")
    .attr("x", barX)
    .attr("y", barY)
    .attr("width", barWidth)
    .attr("height", barHeight)
    .attr("fill", "none")
    .attr("stroke", "#dce1e6")
    .attr("rx", 4)
    .lower();

  const segments = svg
    .selectAll(".bar")
    .data(stackedData, (series) => series.key)
    .join(
      (enter) =>
        enter
          .append("rect")
          .attr("class", "bar")
          .attr("x", (series) => x(series[0][0]))
          .attr("width", 0),
      (update) => update,
      (exit) => exit.remove(),
    )
    .attr("y", barY)
    .attr("height", barHeight)
    .attr("rx", 0)
    .attr("fill", (series) => ACTIVITIES[series.key]?.color ?? "#969DA8")
    .attr("tabindex", 0)
    .attr("role", "img")
    .attr("aria-label", (series) => {
      const share = series[0][1] - series[0][0];
      return `${getActivityLabel(series.key)}: ${(share * 100).toFixed(1)}% of ${getGroupLabel(groupKey)} at ${formatClockTime(dayMinute)}`;
    });

  segments
    .interrupt()
    .transition()
    .duration(dynamicTransitionDuration)
    .attr("x", (series) => x(series[0][0]))
    .attr("width", (series) => Math.max(0, x(series[0][1]) - x(series[0][0])));

  segments
    .selectAll("title")
    .data((series) => [series])
    .join("title")
    .text((series) => {
      const share = series[0][1] - series[0][0];
      return `${getActivityLabel(series.key)}: ${(share * 100).toFixed(1)}%`;
    });

  segments
    .on("mouseenter click focus", function (event, series) {
      d3.select(this).attr("opacity", 0.75);
      if (event.type === "click" || event.type === "focus") {
        d3.select(this).raise();
        this.focus();
      }
      const share = series[0][1] - series[0][0];
      d3.select("#animation-details").text(
        `${getActivityLabel(series.key)} — ${getGroupLabel(groupKey)} at ${formatClockTime(dayMinute)}: ${(share * 100).toFixed(1)}% of the population.`,
      );
    })
    .on("mouseleave blur", function () {
      d3.select(this).attr("opacity", 1);
      d3.select("#animation-details").text(
        "Hover over, tap, or focus on a bar segment to explore its details.",
      );
    });

  svg
    .selectAll(".x-axis")
    .data([null])
    .join("g")
    .attr("class", "x-axis")
    .attr("transform", `translate(0, ${barY + barHeight + 8})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format(".0%")));

  const legend = d3
    .select("#animation-legend")
    .selectAll(".animation-legend-item")
    .data(activitiesList, (activity) => activity)
    .join("div")
    .attr("class", "animation-legend-item")
    .attr("role", "listitem");

  legend
    .selectAll(".animation-legend-swatch")
    .data((activity) => [activity])
    .join("span")
    .attr("class", "animation-legend-swatch")
    .attr("aria-hidden", "true")
    .style("background-color", (activity) => ACTIVITIES[activity]?.color ?? "#969DA8");

  legend
    .selectAll(".animation-legend-label")
    .data((activity) => [activity])
    .join("span")
    .attr("class", "animation-legend-label")
    .text(getActivityLabel);
}

/**
 * Wires up the time slider and play/pause button.
 *
 * @param {(dayMinute: number) => void} onChange
 *   Function to call with the current dayMinute when the slider is updated.
 */
function initializeSlider(onChange) {
  const slider = d3.select("#animation-time");
  const timeLabel = d3.select("#animation-time-label");
  const shell = document.querySelector(".animation-slider-shell");
  const indicator = document.querySelector(".animation-indicator");
  const playButton = d3.select("#animation-play");
  let playbackTimer = null;

  /**
   * Updates the slider with the interpolated day/night styling and the time label, then redraws the chart.
   */
  function updateSlider() {
    const dayMinute = Number(slider.property("value"));
    const progress = dayMinute / MINUTES_PER_DAY;
    const sunlight = 1 - Math.abs(2 * progress - 1);
    const trackColor =
      progress <= 0.5
        ? interpolateColor(midnightColor, noonColor, progress * 2)
        : interpolateColor(noonColor, midnightColor, (progress - 0.5) * 2);

    timeLabel.text(formatClockTime(dayMinute));
    slider.attr("aria-valuetext", formatClockTime(dayMinute));
    shell.style.setProperty("--track-color", trackColor);
    shell.style.setProperty("--thumb-color", interpolateColor(moonColor, sunColor, sunlight));
    shell.style.setProperty("--sun-progress", sunlight);
    shell.style.setProperty("--moon-offset", `${-15 * sunlight - 2}px`);
    indicator.style.left = `${15 + progress * (shell.clientWidth - 30)}px`;
    onChange(dayMinute);
  }

  /**
   * Stops playback and restores the button's play state.
   */
  function stopPlayback() {
    window.clearInterval(playbackTimer);
    dynamicTransitionDuration = transitionDuration;
    playbackTimer = null;
    playButton
      .attr("aria-label", "Play animation")
      .attr("title", "Play animation")
      .text("▶");
    d3.select("#animation-details").text(
      "Hover over, tap, or focus on a bar segment to explore its details.",
    );
    d3.select("#animation-chart")
      .selectAll(".bar")
      .style("pointer-events", "auto");
  }

  slider.on("input", updateSlider);

  playButton.on("click", () => {
    if (playbackTimer !== null) {
      stopPlayback();
      return;
    } else {
      dynamicTransitionDuration = 100;
      d3.select("#animation-chart")
        .selectAll(".bar")
        .style("pointer-events", "none");
    }

    playButton
      .attr("aria-label", "Pause animation")
      .attr("title", "Pause animation")
      .text("❚❚");
    playbackTimer = window.setInterval(() => {
      const nextMinute =
        (Number(slider.property("value")) + 15) % (MINUTES_PER_DAY + 15);
      slider.property("value", nextMinute);
      updateSlider();
      d3.select("#animation-details").text(
        "Details on Demand not available during animation.",
      );
      if (nextMinute == 1440) { stopPlayback(); } // Check termination condition at the end. This allows natural behavior of replaying the animation from the start if the slider is already at the end.
    }, dynamicTransitionDuration);
  });

  window.addEventListener("resize", () => {
    const progress = Number(slider.property("value")) / MINUTES_PER_DAY;
    indicator.style.left = `${15 + progress * (shell.clientWidth - 30)}px`;
  });

  updateSlider();
}

/**
 * Loads and validates the time-distribution data, builds population options,
 * and connects the filter, slider, and chart.
 *
 * @returns {Promise<void>} Resolves after the visualization is initialized.
 */
async function initVis() {
  const data = await d3.csv(DATA_PATHS.timeDistribution, (d) => ({
    ...d,
    minute: d.minute?.trim() ? Number(d.minute) : NaN,
    percentage: d.percentage?.trim() ? Number(d.percentage) : NaN,
  }));
  const validData = data.filter(
    (d) =>
      Number.isInteger(d.minute) &&
      d.minute >= 0 &&
      d.minute < MINUTES_PER_DAY &&
      Number.isFinite(d.percentage) &&
      d.percentage >= 0 &&
      d.percentage <= 1,
  );

  if (validData.length === 0) {
    throw new Error("No valid time distribution data found.");
  }

  const unsupportedActivities = Array.from(
    new Set(
      validData
        .map((d) => d.activity)
        .filter((activity) => !activitiesList.includes(activity)),
    ),
  );

  if (unsupportedActivities.length > 0) {
    throw new Error(
      `Unsupported activity categories: ${unsupportedActivities.join(", ")}`,
    );
  }

  const groups = Array.from(new Set(validData.map(getGroupKey)));
  const filter = d3.select("#animation-filter");

  filter
    .selectAll("option")
    .data(groups)
    .join("option")
    .attr("value", (groupKey) => groupKey)
    .text(getGroupLabel);

  /**
   * Selects all time records associated with one population group.
   *
   * @param {string} groupKey - Identifier for the selected population group.
   * @returns {Array} The group's time-distribution records.
   */
  const groupData = (groupKey) =>
    validData.filter((d) => getGroupKey(d) === groupKey);

  /**
   * Updates the chart and its default details prompt for the current selection.
   *
   * @param {string} groupKey - Identifier for the selected population group.
   * @param {number} dayMinute - Slider time, in minutes since midnight.
   */
  function updateVis(groupKey, dayMinute) {
    renderChart(groupData(groupKey), dayMinute, groupKey);
    d3.select("#animation-details").text(
      "Hover over, tap, or focus on a bar segment to explore its details.",
    );
  }

  initializeSlider((dayMinute) =>
    updateVis(filter.property("value"), dayMinute),
  );

  filter.on("change", function () {
    updateVis(this.value, Number(d3.select("#animation-time").property("value")));
  });

  const initialGroup = groups.includes("overall|all")
    ? "overall|all"
    : groups[0];
  filter.property("value", initialGroup);
  updateVis(initialGroup, Number(d3.select("#animation-time").property("value")));
}

initVis().catch((error) => {
  console.error("Error loading animation:", error);

  d3.select("#animation-chart")
    .append("p")
    .text("Unable to load the visualization.");
});
