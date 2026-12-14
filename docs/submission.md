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

The specific files from ATUS used were atussum_2025.dat and atusact_2025.dat. Missing and blank fields were removed from datasets per the encodings provided in the data dictionary (atus-data-dictionary-2025.pdf). Activity codes were classified into the categories specified by js/config.js per the specifications in the ATUS codebook (atus-2025-coding-lexicon.pdf). In processing of both final datasets, data were grouped by the demographic groupings specified by js/config.js when computing statistics. For consistency with published Bureau of Labor Statistics tables, holidays were also encoded as weekends. 

daily_summary.csv was generated purely from atussum_2025.dat. Data was first melted from wide format to long, transforming columns for each activity into rows with an activity field. Values for minutes spent on an activity were weighted with TUFINLWGT per the user guide (atus-user-guide.pdf) and then transformed accordingly into hour and percentage values for each demographic grouping.

time_distribution.csv was generated from both atussum_2025.dat and atusact_2025.dat. Demographic variables were merged from atussum into atusact in order to perform the necessary demographic grouping. Merging was done on TUCASEID per the user guide. TUSTARTTIM and TUSTOPTIME variables in atusact where transformed into minutes elapsed since 4:00AM in accordance with the convention in the ATUS diary day. Observations were weighted with TUFINLWGT per the user guide before being transformed into percentages for each demographic grouping.

demographic_profiles.csv was generated solely from atussum_2025.dat, using respondent information and activity durations. Invalid records with negative respondent IDs, ages, sex, labor force status, or survey weights were excluded. Respondent characteristics were remade into readable categories: age (15–24, 25–34, 35–44, 45–64, 65+), employment (employed, unemployed, not in labor force), gender (male/female), race (white alone, black alone, asian alone, american indian or native alaska native alone, native hawaiian or pacific islander alone, two or more races, or not reported), ethnicity (Hispanic or Latino, not Hispanic or Latino, or not reported), and education (five attainment levels or not reported based on codes in order from, 31-38(Below Highschool), 39(Highschool diploma/GED), 40-42(Some college), 43(Bachelor), 44-46(Grad) and Not reported). The final survey weight TUFINLWGT was renamed weight.The detailed activity-duration fields were combined into 11 major categories: sleeping, personal care, household activities, caregiving, working, education, eating, leisure, exercise, travel, and other. In each major activity the time spent in minutes was recorded. Household earnings, geography, school enrollment, and children in the household were all excluded characteristics.

### Dataset Size

Data comprises 6,146 unique respondents. Raw data for atusact_2025.dat contains 114,151 observations for activities.
daily_summary.csv comprises 144 records. time_distrubtion.csv comprises 13,729 records. demographic_profiles.csv comprises 6,146 records.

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

**Demographic Profiles Dataset**

| Column | Description |
|---|---|
| weight | Numeric final ATUS respondent weight used to compute weighted averages |
| age_group | TEAGE recorded as 15-24, 25-34, 35-44, 45-64, or 65+ |
| employment | TELFS recorded as employed, unemployed, or not_in_labor_force |
| gender | TESEX recorded as Male or Female |
| race | PTDTRACE recorded as 5 race alone labels, Two or more races, or Not reported |
| ethnicity | PEHSPNON recorded as Hispanic or Latino, Not Hispanic or Latino, or Not reported |
| education_level | PEEDUCA recorded as five educational attainment ranges, or Not reported |
| sleeping | Sleep time spent in minutes per respondent|
| leisure | Leisure time spent in minutes per respondent|
| working | Work time spent in minutes per respondent|
| household | Household time spent in minutes per respondent|
| eating | Eating time spent in minutes per respondent|
| travel | Travel time spent in minutes per respondent|
| personal_care | Personal Care time spent in minutes per respondent|
| caregiving | Caregiving time spent in minutes per respondent|
| education | Education time spent in minutes per respondent|
| exercise | Exercise time spent in minutes per respondent|
| other | Other activities time spent in minutes per respondent|

### Sample Data Items

daily_summary.csv:
dimension       day_type
group            weekday
activity        exercise
avg_minutes    22.344483
avg_hours       0.372408
percentage        1.5517
sample_size         6110

time_distribution.csv:
dimension                age
group                  45-64
minute                  1095
activity       personal_care
percentage          0.091968
sample_size               97

demographic_profiles.csv:
weight                 59251825.316493
age_group              45-64
employment             employed
gender                 Female
race                   Black alone
ethnicity              Not Hispanic or Latino
education_level        Graduate or professional degree
sleeping               450 minutes
working                583 minutes

### Dataset Limitations

All responses to the survey are self-reported and thus may not perfectly represent reality, such as in cases of overreporting, underreporting, or faulty memory. The ATUS survey sample is drawn from the CPS (Current Population Survey), so certain subpopulations may be underrepresented in ATUS data if they are underrepresented in CPS. For a full description of the methodology, consult section 4 of the ATUS user guide.
Travel time was handled on a case-by-case basis according to the perceived purpose of the travel. Some travel time is counted as time dedicated to the task for which that travel is being performed. For more information, consult section 5.4 of the ATUS user guide.
Some demographic groups are deliberately oversampled to ensure an adequate sample size, then weighted accordingly. For more information, consult section 7 of the ATUS user guide.

## Live Demo

https://therealrichardthomas.github.io/471_assignment3/

## Source Code Repository

https://github.com/therealrichardthomas/471_assignment3.git

## AI usage 

ChatGPT was used to support brainstorming of visualization concepts, understand features of ATUS survey data, understand complex graph transformations in JS, ATUS data handling, resolving technical issues, and compare designs against assignment objectives. The Graph visualizations used were created and analyzed by our team, with the use of AI for supporting us in the process. 

## Acknowledgments

U.S. Bureau of Labor Statistics — American Time Use Survey.

D3.js — JavaScript data visualization library.

[Include any additional sources and visualization inspirations used in the final project.]
