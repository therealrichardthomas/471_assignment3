# Everyone Has 24 Hours: How Do We Spend Them?

CMSC471 — Introduction to Information Visualization  
Assignment 3 | Fall 2026

## Team Members

- Richard Thomas
- David Jiang
- Daniel Samuel

**Canvas Group Number:** Group 7

## Visualization Problem

Despite each person receiving the same 24 hours in a day, the way in which time is spent will depend on various factors such as age, gender and ethnicity, life circumstances and responsibilities. It is hard to grasp such variety if the time-use is portrayed via extensive statistical tables with aggregate figures only or some aggregated statistics as these representations don't highlight certain patterns, group differences in demographic data, or variations in time use throughout the day.

Our project resolves the issue of interpretation by providing interactive visuals made up of ATUS data. With the help of visual interaction, you can look at the average use of your time through a horizontal bar chart; you can compare time distribution across certain demographic subgroups; and see a 24 hour cycle of activities through an animated graphic.

## Dataset Description

### Data Source

The dataset is obtained from the 2025 American Time Use Survey, published by the United States Bureau of Labor Statistics. ATUS collects information about how individuals allocate their time throughout a 24-hour diary day, including activity classifications, durations, start and end times, and respondent characteristics.

Official dataset:

https://www.bls.gov/tus/data/datafiles-2025.htm

### Data Transformations

[David: Describe the raw data files used, data cleaning, merging, activity classification, demographic grouping, survey weighting, and aggregation procedures.]

### Dataset Size

[David: Provide the number of raw observations, unique respondents, and records in each final processed dataset.]

### Dataset Schema

The final visualization-ready datasets follow a shared data contract.

**Daily Summary Dataset**

| Column | Description |
|---|---|
| dimension | Demographic comparison dimension |
| group | Population group |
| activity | Activity category identifier |
| avg_minutes | Survey-weighted average minutes per day |
| avg_hours | Survey-weighted average hours per day |
| percentage | Percentage of a 24-hour diary day |
| sample_size | Unweighted number of respondents |

**Time Distribution Dataset**

| Column | Description |
|---|---|
| dimension | Demographic comparison dimension |
| group | Population group |
| minute | Minutes elapsed since 4:00 AM |
| activity | Activity category identifier |
| percentage | Survey-weighted percentage engaged in the activity |
| sample_size | Unweighted number of respondents |

[David: Verify that these schemas match the final processed files and include any additional relevant information.]

### Sample Data Items

[David: Insert representative records from the final processed datasets.]

### Dataset Limitations

[David: Describe survey limitations, missing observations, demographic sample sizes, activity classification limitations, and any relevant methodological considerations.]

## Live Demo

[Daniel: Insert GitHub Pages URL.]

## Source Code Repository

https://github.com/therealrichardthomas/471_assignment3.git

## Acknowledgments

U.S. Bureau of Labor Statistics — American Time Use Survey.

D3.js — JavaScript data visualization library.

[Include any additional sources and visualization inspirations used in the final project.]