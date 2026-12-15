# ATUS Project — Technical Handoff

This document was intended for group members during development of the project to detail intended division of labor and summarize existing code. As the project has evolved, some of this information relating to location of functions in code and who completed what tasks is no longer accurate.

## 1. Data Contract

All visualizations must follow the shared dataset schemas, activity identifiers, demographic identifiers, and configuration defined below.

The purpose of this contract is to allow team members to develop their components independently while maintaining compatibility across the application.

## 2. Dataset Locations

| File | Owner | Purpose |
|---|---|---|
| `data/processed/overview_initial.csv` | Richard | Initial overview visualization using published BLS statistics |
| `data/processed/daily_summary.csv` | David | Final overview and demographic comparison visualizations |
| `data/processed/demographic_profiles.csv` | Daniel | Combined age, employment, and gender comparison profiles for visualization 2 |
| `data/processed/time_distribution.csv` | David | Animated time-of-day visualization |
| `data/processed/metadata.json` | David | Dataset sources, sample sizes, transformations, and limitations |

## 3. Dataset Schemas

### overview_initial.csv

| Column | Type | Description |
|---|---|---|
| dimension | String | Demographic comparison dimension |
| group | String | Population group |
| activity | String | Activity identifier |
| avg_hours | Float | Average hours spent per day |

This dataset contains selected published BLS summary statistics and will allow the overview visualization to be developed independently of the microdata preprocessing.

### daily_summary.csv

| Column | Type | Description |
|---|---|---|
| dimension | String | Demographic comparison dimension |
| group | String | Population group |
| activity | String | Activity identifier |
| avg_minutes | Float | Survey-weighted average minutes per day |
| avg_hours | Float | Survey-weighted average hours per day |
| percentage | Float | Percentage of the 24-hour diary day |
| sample_size | Integer | Unweighted number of respondents in the group |

Each row represents one activity for one population group.

The combination of dimension, group, and activity must uniquely identify each row.

### demographic_profiles.csv

| Column | Type | Description |
|---|---|---|
| weight | Float | Final ATUS respondent weight |
| age_group | String | Age band |
| employment | String | Employment group |
| gender | String | Male/female group |
| race | String | Recode of respondent race |
| ethnicity | String | Hispanic origin group |
| education_level | String | Educational attainment band |
| activity columns | Float | Respondent minutes in each of the 11 major activity categories |

Each row represents one respondent. with transformed fields derived from the survey codes to help the comparison chart compute weighted averages across multiple categories given multiple demographics.

### time_distribution.csv

| Column | Type | Description |
|---|---|---|
| dimension | String | Demographic comparison dimension |
| group | String | Population group |
| minute | Integer | Minutes elapsed since 4:00 AM |
| activity | String | Activity identifier |
| percentage | Float | Survey-weighted percentage of respondents performing the activity at the specified time |
| sample_size | Integer | Unweighted number of respondents in the group |

Each row represents one activity at a specific observation point for a population group.

The combination of dimension, group, minute, and activity must uniquely identify each row.

Observation points should occur in 15-minute increments, beginning at minute 0 and ending at minute 1425.

## 4. Activity Identifiers

All activity identifiers must match the keys defined in `js/config.js`.

| Identifier | Activity |
|---|---|
| sleeping | Sleeping |
| working | Work and related activities |
| education | Education |
| leisure | Leisure and socializing |
| household | Household activities |
| eating | Eating and drinking |
| exercise | Exercise and sports |
| caregiving | Caregiving |
| travel | Travel |
| personal_care | Personal care |
| other | Other activities |

The preprocessing script should map original ATUS activity codes into these mutually exclusive categories. The mapping must be documented.

## 5. Demographic Identifiers

| Dimension | Accepted Groups |
|---|---|
| overall | all |
| age | 15-24, 25-34, 35-44, 45-64, 65+ |
| sex | male, female |
| employment | employed, unemployed, not_in_labor_force |
| day_type | weekday, weekend |

For initial consistency with published BLS tables, weekend includes holidays. Any differences in classification must be documented and reflected in the visualization labels.

Demographic dimensions should initially be treated independently rather than combined into multiple simultaneous filters.

## 6. Data Processing and Validation Requirements

- Use the 2025 American Time Use Survey.
- Use the appropriate ATUS respondent survey weights for population estimates.
- Include respondents who spend zero minutes performing an activity when calculating population-wide averages.
- Ensure activity categories are mutually exclusive and collectively cover the entire diary day.
- Ensure each population group's average activity durations total approximately 1,440 minutes or 24 hours.
- Ensure activity percentages total approximately 100% at each observation point for each population group.
- Calculate avg_hours as avg_minutes divided by 60.
- Calculate daily activity percentage as avg_minutes divided by 1440, multiplied by 100.
- Percentages must be represented on a 0–100 scale.
- Include zero-valued activity records where appropriate.
- Do not represent missing or unavailable observations as zero.
- Avoid duplicate records.
- Document missing data, exclusions, and survey limitations.
- Use real ATUS data only.

## 7. Time Conventions

The ATUS diary day begins at 4:00 AM and ends at 4:00 AM the following day.

Time values must represent minutes elapsed since the beginning of the diary day.

| Minute | Clock Time |
|---|---|
| 0 | 4:00 AM |
| 240 | 8:00 AM |
| 480 | 12:00 PM |
| 720 | 4:00 PM |
| 960 | 8:00 PM |
| 1200 | 12:00 AM |
| 1425 | 3:45 AM |

The animation dataset represents activity distributions at specific times, not individual respondent trajectories.

## 8. Shared Configuration

All visualizations should import activity labels, activity colors, data paths, and formatting functions from `js/config.js` where applicable.

Avoid redefining activity colors or identifiers in individual visualization scripts.

## 9. Final Dataset Integration

The overview visualization initially uses `overview_initial.csv`.

Once `daily_summary.csv` is available, update the overview data path in `js/config.js` to point to the final dataset.

The initial published BLS activity categories may differ from the custom activity categories used in the final dataset, particularly regarding travel and exercise. Update the overview labels, source notes, and demographic descriptions accordingly.

The initial overview dataset contains selected activities, so the 24-hour completeness requirement does not apply to it.

## 10. Data Sources

American Time Use Survey — U.S. Bureau of Labor Statistics

https://www.bls.gov/tus/

2025 ATUS Microdata Files:

https://www.bls.gov/tus/data/datafiles-2025.htm

Additional preprocessing methodology, dataset statistics, and limitations will be documented after the final datasets are prepared.

## 11. Initial Overview Dataset

The initial overview visualization uses published 2025 American Time Use Survey summary statistics from the U.S. Bureau of Labor Statistics.

### Sources

- Table 1 — Average daily time use by sex: https://www.bls.gov/news.release/atus.t01.htm
- Table 2 — Average daily time use on weekdays and weekends: https://www.bls.gov/news.release/atus.t02.htm

### Dataset Information

- File: `data/processed/overview_initial.csv`
- Format: CSV
- Records: 30
- Columns: 4
- Activity categories: 6
- Population groups: 5
- Unit of measurement: Average hours per day
- Population: Civilian population aged 15 and older

### Data Transformations

Selected published BLS statistics were transcribed from their original wide tabular format into a long CSV format. Activity names and population groups were mapped to the identifiers established in the shared data contract.

The original numerical values were preserved without modification.

### Limitations

- The initial dataset contains selected activities and does not represent a complete 24-hour breakdown.
- The published leisure category includes sports and exercise.
- Major published activity categories include related travel time.
- Weekend estimates include holidays.
- The estimates represent population-wide averages, including individuals who did not perform the specified activity.

### Final Integration

Once `daily_summary.csv` becomes available, update the overview dataset path in `config.js` and verify that activity labels, demographic labels, and source acknowledgments match the final processed dataset.

## 12. Website Architecture

The website is implemented using HTML, CSS, JavaScript, and D3.js v7.

D3.js is loaded globally through a CDN. Individual visualization scripts use JavaScript modules to import shared configuration from `js/config.js`.

The website does not require backend infrastructure, a database, or a Node.js server.

### Running Locally

From the root directory of the repository, run:

`python3 -m http.server 8000`

Open http://localhost:8000 in a web browser.

## 13. Visualization Containers

Each visualization has designated HTML containers.

| Visualization | Chart Container | Controls Container |
|---|---|---|
| Overview | `overview-chart` | `overview-filter` |
| Demographic Comparison | `comparison-chart` | `comparison-controls` |
| Animation | `animation-chart` | `animation-controls` |

Additional HTML elements:

| Element ID | Purpose |
|---|---|
| `overview-details` | Overview activity details |
| `overview-source` | Overview dataset acknowledgment |
| `comparison-details` | Demographic comparison activity details |
| `animation-placeholder` | Temporary animation placeholder |
| `dataset-methodology` | Final dataset methodology |

Visualization implementations should render within their designated containers to avoid interfering with other components.

## 14. Shared Styling

The global stylesheet is located at `css/style.css`.

Reusable CSS classes include:

- `.story-section` — Consistent section layout and spacing.
- `.chart-card` — Visualization container styling.
- `.chart-controls` — Interactive control layout.
- `.section-description` — Explanatory section text.
- `.source-note` — Dataset source acknowledgments.
- `.eyebrow` — Section labels.
- `.placeholder` — Temporary development placeholders.

Global CSS variables define the website's colors, typography, spacing, and layout.

Activity-specific colors and labels are defined separately in `js/config.js`.

Visualization-specific CSS should be scoped to the corresponding visualization container or placed in a separate stylesheet.

Avoid using unscoped selectors such as `.bar`, `rect`, or `svg` that may unintentionally affect other visualizations.

## 15. Overview Visualization

The overview visualization is implemented in `js/overview.js`.

### Primary Functions

| Function | Purpose |
|---|---|
| `initOverview()` | Loads and validates the dataset, generates population options, and initializes the chart. |
| `renderChart()` | Renders and updates the SVG visualization. |
| `getActivityLabel()` | Returns the appropriate activity display label. |
| `getGroupKey()` | Creates a unique population group identifier. |
| `getGroupLabel()` | Returns the population group's display label. |
| `showActivityDetails()` | Displays activity duration and percentage of a diary day. |

### Current Features

- Dynamic demographic options based on available records.
- Consistent horizontal scale across population groups.
- Dynamic chart height based on activity count.
- Keyed D3 data binding.
- Animated transitions for bars and value labels.
- Hover, click, and keyboard-focus interactions.
- Activity details and native browser tooltips.
- Numerical data validation and error handling.

The overview visualization currently loads `data/processed/overview_initial.csv`.

## 16. David — Data and Comparison Integration

### Final Dataset

Generate the processed datasets according to the data contract established in Sections 1–10.

Once `daily_summary.csv` has been generated and validated, update the overview path in `js/config.js`:

Before:

`overview: "data/processed/overview_initial.csv"`

After:

`overview: "data/processed/daily_summary.csv"`

The overview visualization dynamically determines activity categories, population groups, chart height, and the horizontal scale from the loaded dataset.

Verify that all activity identifiers and demographic groups match the data contract.

### Required Overview Updates

- Verify that all final activities render correctly.
- Verify the activity ordering and consistency between population groups.
- Verify that demographic labels match the final data definitions.
- Update the `overview-source` element in `index.html`.
- Remove any initial dataset limitations that no longer apply.
- Document any new dataset limitations.
- Retest the overview visualization with the final dataset.

### Demographic Comparison Visualization

Implement the visualization in `js/overview.js`.

Use the following HTML containers:

- `#comparison-chart`
- `#comparison-controls`

Import shared activity labels and colors from `js/config.js`.

The existing module script in `index.html` initializes both the overview and demographic comparison visualizations.

### Dataset Documentation

Complete the dataset methodology section in `index.html`, `docs/submission.md`, and the README.

Include data sources, transformations, dataset size, schema, sample data observations, survey weighting methodology, and limitations.

## 17. Daniel — Animation and Application Integration

### Animated Visualization

Implement the visualization in `js/animation.js`, with additional JavaScript files if necessary.

Use the following HTML containers:

- `#animation-chart`
- `#animation-controls`

Load `data/processed/time_distribution.csv` using the shared configuration.

The dataset represents survey-weighted activity distributions at specific points throughout the day.

The ATUS diary begins at 4:00 AM and ends at 4:00 AM the following day.

If animated dots represent aggregated activity percentages rather than actual respondent trajectories, clearly explain this distinction to users.

### Integration

- Import shared activity labels and colors from `js/config.js`.
- Connect the animation script to `index.html`.
- Remove `#animation-placeholder` once the visualization is functional.
- Ensure the visualization works alongside the overview and comparison charts.
- Implement shared interactions where appropriate.
- Verify desktop and mobile usability.

If a centralized initialization file is introduced, ensure that the existing overview visualization is initialized only once.

### Deployment

Deploy the final application through GitHub Pages.

Verify that all CSV paths, JavaScript modules, stylesheets, and visualizations work correctly on the deployed website.

Add the final live demo URL to the README and assignment submission document.

## 18. GitHub Collaboration Workflow

The repository uses the following branches:

| Branch | Purpose |
|---|---|
| `main` | Final production application |
| `integration` | Combined development and testing |
| `richard` | Website foundation and overview visualization |
| `david` | Data preprocessing and comparison visualization |
| `daniel` | Animated visualization and final integration |

David and Daniel should create their respective branches from the updated integration branch after Richard's work has been merged.

Each member should work on their designated files and submit a pull request into the integration branch.

The completed integration branch should be reviewed and tested before merging into main.

## 19. Remaining Responsibilities

### David

- Process and validate the raw ATUS datasets.
- Generate the final visualization-ready CSV files.
- Connect the final dataset to the overview visualization.
- Implement the demographic comparison visualization.
- Complete dataset documentation.

### Daniel

- Implement the animated visualization.
- Develop animation controls and demographic filtering.
- Integrate the completed visualizations.
- Perform final application testing.
- Deploy the website.
- Insert the final deployment URL into the submission document.

### Shared

- Review final visualization accuracy.
- Verify source acknowledgments.
- Complete the final submission document.
- Export and submit the required PDF to Canvas-ELMS.
