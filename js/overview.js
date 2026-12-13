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
const rowHeight = 48;
const margin = { top: 20, right: 70, bottom: 55, left: 200 };

const d3 = window.d3;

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
      d3.select("#overview-details").text(
        "Hover over, tap, or focus on a bar to explore its details.",
      );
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


function initComparison() {
  const chart = d3.select("#comparison-chart");
  const controls = d3.select("#comparison-controls");
  const details = d3.select("#comparison-details");

  //Available filters
  const filters = [
    {
      key: "age_group",
      label: "Age",
      values: ["15-24", "25-34", "35-44", "45-64", "65+"]
    },
    {
      key: "employment",
      label: "Employment",
      values: ["employed", "unemployed", "not_in_labor_force"]
    },
    {
      key: "gender",
      label: "Gender",
      values: ["Female", "Male"]
    },
    {
      key: "race",
      label: "Race",
      values: [
        "White alone",
        "Black alone",
        "American Indian or Alaska Native alone",
        "Asian alone",
        "Native Hawaiian or Pacific Islander alone",
        "Two or more races",
        "Not reported"
      ]
    },
    {
      key: "ethnicity",
      label: "Hispanic origin",
      values: [
        "Hispanic or Latino",
        "Not Hispanic or Latino",
        "Not reported"
      ]
    },
    {
      key: "education_level",
      label: "Education",
      values: [
        "Less than high school",
        "High school diploma or GED",
        "Some college or associate degree",
        "Bachelor's degree",
        "Graduate or professional degree",
        "Not reported"
      ]
    }
  ];

  const activityOrder = Object.keys(ACTIVITIES);

  const pieWidth = 460;
  const pieHeight = 340;
  const radius = 145;

  let data = [];
  let selectedActivity = null;

  //Assign filter value names
  function groupName(filter, value) {
    if (value === "all") {
      return `All ${filter.label.toLowerCase()} groups`;
    }

    if (filter.key === "gender") {
      return value === "Male" ? "Men" : "Women";
    }

    if (filter.key === "employment") {
      const names = {
        employed: "Employed",
        unemployed: "Unemployed",
        not_in_labor_force: "Not in labor force"
      };

      return names[value];
    }

    if (filter.key === "age_group") {
      return `Age ${value}`;
    }

    return value;
  }

  function selectedValues() {
    const selected = {};

    filters.forEach(filter => {
      selected[filter.key] = controls
        .select(`#comparison-${filter.key}`)
        .property("value");
    });

    return selected;
  }

  //group each filter name together in one array
  function describeSelection(selected) {
    const chosen = filters
      .filter(filter => selected[filter.key] !== "all")
      .map(filter => groupName(filter, selected[filter.key]));

    return chosen.length ? chosen.join(" · ") : "All respondents";
  }

  function render() {
    chart.selectAll("*").remove();

    const selected = selectedValues();

    //only keep respondents who match every selected filter
    const records = data.filter(row =>
      filters.every(filter =>
        selected[filter.key] === "all" ||
        row[filter.key] === selected[filter.key]
      )
    );

    const sampleSize = records.length;

    //no filter matches edge case
    if (sampleSize === 0) {
      chart.append("p")
        .attr("class", "comparison-empty")
        .text("No respondents match this combination of filters");

      details.text("Try adjusting the filters to see more results");
      return;
    }

    //get the weighted average activity times
    const totalWeight = d3.sum(records, row => row.weight);

    const values = activityOrder.map(activity => {
      const avgMinutes = d3.sum(records, row =>
        row.weight * row[activity]
      ) / totalWeight;

      return {
        activity: activity,
        avgMinutes: avgMinutes,
        avgHours: avgMinutes / 60,
        //1440 mins in a day
        percentage: (avgMinutes / 1440) * 100
      };
    }).filter(row => row.percentage > 0);

    //make pie svg
    const svg = chart.append("svg")
      .attr("viewBox", `0 0 ${pieWidth} ${pieHeight}`)
      .attr("role", "group")
      .attr("aria-label",
        `Average daily activities for ${describeSelection(selected)}`
      );

    const pie = d3.pie()
      .sort(null)
      .value(row => row.percentage)(values);

    const arc = d3.arc()
      .innerRadius(0)
      .outerRadius(radius);

    const pulledArc = d3.arc()
      .innerRadius(0)
      .outerRadius(radius + 14);

    const plot = svg.append("g")
      .attr("transform",
        `translate(${pieWidth / 2}, ${pieHeight / 2 - 8})`
      );

    //Translate pie slice outwards by
    function sliceTranslation(row, distance) {
      const [cx, cy] = arc.centroid(row);
      //use pythag. theorem to get midpoint of pie slice
      //once we get the midpoint, we can get the direction of length to translate the distance variable
      const length = Math.sqrt(cx * cx + cy * cy) || 1;

      return `translate(${cx / length * distance}, ${cy / length * distance})`;
    }

    //Slice appearance update
    function applySelection() {
      slices
        .attr("fill", row => {
          if (selectedActivity && row.data.activity !== selectedActivity) {
            return "#cbd2da";
          }

          return ACTIVITIES[row.data.activity]?.color ?? "#969DA8";
        })
        .attr("opacity", row =>
          selectedActivity && row.data.activity !== selectedActivity
            ? 0.58
            : 1
        )
        .attr("transform", row => {
          if (row.data.activity !== selectedActivity) {
            return null;
          }

          return sliceTranslation(row, 15);
        })
        .attr("d", row =>
          row.data.activity === selectedActivity
            ? pulledArc(row)
            : arc(row)
        );
        //move the labels on click, and grey out the others
        labels
          .style("opacity", row =>
            selectedActivity && row.data.activity !== selectedActivity ? 0 : 1
          )
          .attr("transform", row =>
            row.data.activity === selectedActivity
              ? sliceTranslation(row, 15)
              : null
          );
    }

    function showSliceDetails(row, selection, n) {
      details.text(
        `${getActivityLabel(row.activity)} — ${describeSelection(selection)}: ` +
        `${row.avgHours.toFixed(2)} hours per day ` +
        `(${row.percentage.toFixed(1)}% of the day). ` +
        `Respondents in sample: ${Number(n).toLocaleString()}.`
      );
    }

    function resetDetails(selection, n) {
      let selectionNote = " Click a pie slice or legend item to highlight an activity.";

      if (selectedActivity) {
        selectionNote = ` Selected: ${getActivityLabel(selectedActivity)}.`;
      }

      details.text(
        `${describeSelection(selection)} - ` +
        `${Number(n).toLocaleString()} respondents in the sample. ` +
        `Percentages show each activity's share of an average 24-hour day.` +
        selectionNote
      );
    }

    //Create pie slices
    const slices = plot.selectAll("path")
      .data(pie, row => row.data.activity)
      .join("path")
      .attr("class", "comparison-slice")
      .attr("d", arc)
      .attr("fill", row =>
        ACTIVITIES[row.data.activity]?.color ?? "#969DA8"
      )
      .attr("tabindex", 0)
      .attr("aria-label", row =>
        `${getActivityLabel(row.data.activity)}, ` +
        `${describeSelection(selected)}: ` +
        `${row.data.percentage.toFixed(1)}% of the day`
      );
    //add percentage labels if slice >= 5 %
    const labels = plot.selectAll(".slice-label")
      .data(pie)
      .join("text")
      .attr("class", "slice-label")
      .attr("x", row => arc.centroid(row)[0])
      .attr("y", row => arc.centroid(row)[1])
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .style("fill", "#142d43")
      .style("font-size", "12px")
      .style("font-weight", "bold")
      .style("pointer-events", "none")
      .text(row => row.data.percentage >= 5
          ? `${row.data.percentage.toFixed(1)}%`
          : ""
      );

slices
  .on("mouseenter", (event, row) => {
    if (selectedActivity) return;

    //transform pie slice on hover
    d3.select(event.currentTarget)
      .interrupt()
      .transition()
      .duration(170)
      .attr("transform", sliceTranslation(row, 7));
    //transform % label on hover
    labels
      .filter(label => label.data.activity === row.data.activity)
      .interrupt()
      .transition()
      .duration(170)
      .attr("transform", sliceTranslation(row, 7));
  })

  .on("mouseleave", (event, row) => {
    const distance = row.data.activity === selectedActivity ? 15 : 0;

    // Return the slice to its original position
    d3.select(event.currentTarget)
      .interrupt()
      .transition()
      .duration(170)
      .attr("transform",
        distance ? sliceTranslation(row, distance) : null
      );

    // Return its percentage label to the matching position
        labels
          .filter(label => label.data.activity === row.data.activity)
          .interrupt()
          .transition()
          .duration(170)
          .attr("transform",
            distance ? sliceTranslation(row, distance) : null
          );
      })

      .on("click", (event, row) => {
        if (selectedActivity && selectedActivity !== row.data.activity) return;

        if (selectedActivity === row.data.activity) {
          selectedActivity = null;
        } else {
          selectedActivity = row.data.activity;
        }

        applySelection();

        if (selectedActivity) {
          showSliceDetails(row.data, selected, sampleSize);
        } else {
          resetDetails(selected, sampleSize);
        }

        if (event.detail > 0) {
          event.currentTarget.blur();
        }
      });

    // Add tooltips to pie slices
    slices.append("title")
      .text(row =>
        `${getActivityLabel(row.data.activity)}: ` +
        `${row.data.avgHours.toFixed(2)} hours ` +
        `(${row.data.percentage.toFixed(1)}%)`
      );

    const legend = chart.append("div")
      .attr("class", "comparison-legend");

    const legendData = values.map(row => ({
      activity: row.activity,
      row: row
    }));

    const items = legend.selectAll("button")
      .data(legendData)
      .join("button")
      .attr("type", "button")
      .attr("class", "legend-item");

    items
      .on("click", (event, item) => {
        if (selectedActivity && selectedActivity !== item.activity) return;

        if (selectedActivity === item.activity) {
          selectedActivity = null;
        } else {
          selectedActivity = item.activity;
        }

        applySelection();

        if (selectedActivity) {
          showSliceDetails(item.row, selected, sampleSize);
        } else {
          resetDetails(selected, sampleSize);
        }
      });

    //Add a colored square to each legend item.
    items.append("i")
      .style("background-color", item =>
        ACTIVITIES[item.activity]?.color ?? "#969DA8"
      );
    //Add activity name/text
    items.append("span")
      .text(item => getActivityLabel(item.activity));

    //Show the initial chart appearance and details
    applySelection();
    resetDetails(selected, sampleSize);
  }

  function initializeFilters() {
    filters.forEach(filter => {
      const control = controls.append("div")
        .attr("class", "comparison-filter");

      const id = `comparison-${filter.key}`;

      control.append("label")
        .attr("for", id)
        .text(filter.label);

      //Only include values that exist in the data
      const availableValues = filter.values.filter(value =>
        data.some(row => row[filter.key] === value)
      );

      const options = ["all", ...availableValues];

      const select = control.append("select")
        .attr("id", id)
        .attr("aria-label", `Filter by ${filter.label.toLowerCase()}`);

      select.selectAll("option")
        .data(options)
        .join("option")
        .attr("value", value => value)
        .text(value =>
          value === "all" ? "All" : groupName(filter, value)
        );

      select.property("value", "all");
    });

    //Update the pie chart on filter changes
    controls.selectAll("select")
      .on("change", () => {
        selectedActivity = null;
        render();
      });
  }
  
  d3.csv("data/processed/demographic_profiles.csv", d3.autoType)
    .then(rows => {
      data = rows;
      initializeFilters();
      render();
    })
    .catch(error => {
      console.error("Error loading demographic profiles:", error);

      chart.append("p")
        .text("Unable to load demographic comparison data.");
    });
}


initComparison();

function initUserComparison() {
  const d3 = window.d3;
  const activities = Object.keys(ACTIVITIES).filter(activity => activity !== "other");

  const form = d3.select("#user-comparison-form");
  const activityFilter = d3.select("#user-comparison-activity");
  const hoursInput = d3.select("#user-comparison-hours");
  const inputNote = d3.select("#user-comparison-input-note");
  const submit = d3.select("#user-comparison-submit");
  const chart = d3.select("#user-comparison-chart");
  const result = d3.select("#user-comparison-result");

  //tracks requests so outdated CSV responses don't overwrite newer comparisons
  let comparisonRequest = 0;

  activities.forEach(activity => {
    activityFilter.append("option")
      .attr("value", activity)
      .text(getActivityLabel(activity));
  });

  function updateForm() {
    comparisonRequest += 1;

    const activity = activityFilter.property("value");
    hoursInput.property("disabled", !activity);

    const valid =
      Boolean(activity) &&
      hoursInput.property("value") !== "" &&
      hoursInput.node().checkValidity();

    submit.property("disabled", !valid);

    inputNote.text(
      !activity
        ? "Choose an activity and enter the hours you spend on it."
        : !hoursInput.property("value")
          ? `Enter hours spent on ${getActivityLabel(activity).toLowerCase()}.`
          : valid
            ? "Ready to compare."
            : "Enter a value from 0 to 24 in quarter-hour increments."
    );

    chart.selectAll("*").remove();
    result.html("<p>Submit your selected activity to see how it compares.</p>");
    result.property("hidden", true);
  }

  activityFilter.on("change", updateForm);
  hoursInput.on("input", updateForm);

  function drawComparison(activity, userHours, averageHours, sampleSize) {
    const margin = { top: 24, right: 28, bottom: 52, left: 135 };
    const width = 760;
    const height = 190;
    const labels = ["U.S. average", "Your day"];

    //set the chart's scale based on whichever value is larger, leaving extra room at the end
    const maximum = Math.max(userHours, averageHours, 1);

    const x = d3.scaleLinear()
      .domain([0, maximum * 1.15])
      .nice()
      .range([margin.left, width - margin.right]);

    const y = d3.scaleBand()
      .domain(labels)
      .range([margin.top, height - margin.bottom])
      .padding(0.3);

    const svg = chart.append("svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "group")
      .attr("aria-label", `${getActivityLabel(activity)}: your hours compared with the U.S. average`);

    svg.append("g")
      .attr("class", "user-comparison-axis")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).ticks(6).tickFormat(value => `${value}h`));

    svg.append("g")
      .attr("class", "user-comparison-axis")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickSize(0))
      .call(axis => axis.select(".domain").remove());

    const bars = [
      { label: "U.S. average", hours: averageHours, color: "#cbd5e1" },
      { label: "Your day", hours: userHours, color: ACTIVITIES[activity]?.color ?? "#508CBF" }
    ];

    //d3 creates one bar for each item and uses the scales to calculate its position and width
    svg.selectAll(".comparison-hour-bar")
      .data(bars)
      .join("rect")
      .attr("class", "comparison-hour-bar")
      .attr("x", x(0))
      .attr("y", item => y(item.label))
      .attr("width", item => x(item.hours) - x(0))
      .attr("height", y.bandwidth())
      .attr("fill", item => item.color)
      .append("title")
      .text(item => `${getActivityLabel(activity)} — ${item.label}: ${item.hours.toFixed(2)} hours`);

    svg.append("text")
      .attr("class", "user-comparison-chart-title")
      .attr("x", margin.left)
      .attr("y", 15)
      .text(`Hours spent on ${getActivityLabel(activity).toLowerCase()}`);

    svg.append("text")
      .attr("class", "user-comparison-axis-title")
      .attr("x", (margin.left + width - margin.right) / 2)
      .attr("y", height - 6)
      .attr("text-anchor", "middle")
      .text("Hours in a typical day");

    //calculate how far the user's result is from the average, as a percentage
    const difference = (userHours - averageHours) / averageHours * 100;
    //assign it as unique if >= 20% difference
    const unique = Math.abs(difference) >= 20;

    result.html("");
    result.property("hidden", false);
    result.classed("is-unique", unique).classed("fits-average", !unique);

    result.append("p")
      .attr("class", "user-comparison-verdict")
      .text(unique ? "Wow you are pretty unique!" : "Seems like you fit right in :)");

    result.append("p")
      .text(
        `You entered ${userHours.toFixed(2)} hours; the U.S. average is ${averageHours.toFixed(2)} hours. ` +
        `That is a ${Math.abs(difference).toFixed(1)}% ${difference >= 0 ? "increase" : "decrease"} from average.`
      );

    result.append("p")
      .attr("class", "user-comparison-sample")
      .text(`U.S. average based on ${Number(sampleSize).toLocaleString()} respondents.`);
  }

  form.on("submit", event => {
    event.preventDefault();

    const activity = activityFilter.property("value");
    const rawHours = hoursInput.property("value");

    if (!activity || rawHours === "" || !hoursInput.node().checkValidity()) {
      return;
    }

    const userHours = Number(rawHours);
    const requestId = ++comparisonRequest;

    chart.selectAll("*").remove();
    result.property("hidden", true).html("<p>Updating your comparison…</p>");

    d3.csv(DATA_PATHS.dailySummary, d3.autoType)
      .then(rows => {
        //ignore the response if the user has changed the form since this request started
        if (requestId !== comparisonRequest) return;

        const average = rows.find(row =>
          row.dimension === "overall" &&
          row.group === "all" &&
          row.activity === activity
        );

        if (!average || !Number.isFinite(average.avg_hours) || average.avg_hours <= 0) {
          result.property("hidden", false)
            .html("<p>Unable to find the U.S. average for this activity.</p>");
          return;
        }

        drawComparison(activity, userHours, average.avg_hours, average.sample_size);
      })
      .catch(error => {
        if (requestId !== comparisonRequest) return;

        console.error("Unable to load user-comparison average data:", error);

        result.property("hidden", false)
          .html("<p>Unable to load the U.S. average activity data.</p>");
      });
  });
}

initUserComparison();

