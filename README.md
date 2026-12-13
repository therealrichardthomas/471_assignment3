# Everyone Has 24 Hours: How Do We Spend Them?

CMSC471 — Introduction to Information Visualization  
University of Maryland | Fall 2026

## Project Overview

Although everyone has the same 24 hours in a day, the way individuals allocate their time varies depending on their demographic characteristics, lifestyles, and responsibilities. This project explores these differences using data from the American Time Use Survey (ATUS).

Through a series of interactive visualizations, users can examine average daily time allocation, compare different demographic groups, and explore how activities change throughout the course of a day.

## Team Members

| Member | Responsibilities |
|---|---|
| Richard Thomas | Project infrastructure, website design, overview visualization, and initial documentation |
| David Jiang | Data preprocessing, demographic comparison visualization, and dataset documentation |
| Daniel Samuel | Animated visualization, application integration, testing, and deployment |

## Visualizations

### 1. Where Does Our Time Go?

An interactive horizontal bar chart displaying average daily time spent across different activities.

Features:
- Dynamic population group selection
- Animated bar and value-label transitions
- Activity-specific colors
- Hover tooltips and details on demand
- Average duration and percentage of a 24-hour day
- Keyboard navigation support

### 2. How Different Are Our Lives?

An interactive demographic comparison visualization exploring differences in daily time allocation across population groups.

### 3. A Day in Motion

An interactive time-of-day visualization exploring how people's activities change throughout a 24-hour diary day, with population-group selection, a 15-minute time slider, and playback controls.

## Technologies

- HTML5
- CSS3
- JavaScript
- D3.js v7
- Python for data preprocessing
- GitHub Pages

## Running the Project Locally

1. Clone the repository. 
`git clone https://github.com/therealrichardthomas/471_assignment3.git`
2. Navigate to the root directory of the project.
3. Start a local HTTP server using the following command:

`python3 -m http.server 8000`

4. Open http://localhost:8000 in a web browser.

D3.js is loaded through a CDN, so no npm installation or additional frontend dependencies are required. An internet connection is required to load the library.

## Project Structure

- `index.html` — Main website structure and content.
- `css/` — Global and visualization-specific stylesheets.
- `js/` — Shared configuration and visualization implementations.
- `data/raw/` — Local raw ATUS datasets.
- `data/processed/` — Visualization-ready datasets.
- `scripts/` — Data preprocessing scripts.
- `docs/` — Project documentation, data contract, and submission draft.

## Dataset

This project uses the 2025 American Time Use Survey, published by the United States Bureau of Labor Statistics.

Official microdata:
https://www.bls.gov/tus/data/datafiles-2025.htm

The initial overview visualization uses published statistics from Tables 1 and 2 of the 2025 ATUS release.

- Table 1: <https://www.bls.gov/news.release/atus.t01.htm>
- Table 2: <https://www.bls.gov/news.release/atus.t02.htm>

These statistics represent average daily time allocation for the civilian population aged 15 and older.

Additional data preprocessing methodology, dataset descriptions, and limitations will be documented following completion of the final processed datasets.

## Development Status

- Project infrastructure — Complete
- Shared configuration and data contract — Complete
- Website structure and styling — Complete
- Initial overview dataset — Complete
- Interactive overview visualization — Complete
- Microdata preprocessing — Complete
- Demographic comparison visualization — Complete
- Animated visualization — Complete
- Final integration and deployment — Complete

## Live Demo

<https://therealrichardthomas.github.io/471_assignment3/>

## Acknowledgments

- U.S. Bureau of Labor Statistics — American Time Use Survey
- D3.js — Data visualization library

Additional visualization inspirations and references will be acknowledged where applicable.
