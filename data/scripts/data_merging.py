import pandas as pd

summary = pd.read_csv('./atussum_2025.csv')
activity = pd.read_csv('./atusact_2025.csv')

CATEGORY_MAP = {
    '01': 'personal_care',
    '02': 'household',
    '03': 'caregiving',
    '04': 'caregiving',
    '05': 'working',
    '06': 'education',
    '11': 'eating',
    '12': 'leisure',
    '13': 'exercise',
    '18': 'travel',
}

def encode_activity(act_code: str) -> str:
    """
    Schema from config.js and matching categories from ATUS:
    | Identifier | Activity | mapped categories from ATUS data
    |---|---|
    | sleeping | Sleeping | 0101XX, ATUS encoding includes sleeplessness (i.e. trying and failing to sleep)
    | working | Work and related activities | 05XXXX
    | education | Education | 06XXXX
    | leisure | Leisure and socializing | 12XXXX
    | household | Household activities | 02XXXX
    | eating | Eating and drinking | 11XXXX
    | exercise | Exercise and sports | 13XXXX
    | caregiving | Caregiving | 03XXXX, 04XXXX
    | travel | Travel | 18XXXX
    | personal_care | Personal care | 0102XX, 0103XX, 0104XX, 0105XX, 0199XX
    | other | Other activities | All else
    """
    if len(act_code) == 5:
        act_code = "0" + act_code

    if act_code.startswith('0101'):
        return 'sleeping'
        
    return CATEGORY_MAP.get(act_code[:2], 'other')

def age_group(age: int) -> str:
    age_str = ''
    
    if (0 <= age) and (age <= 14): # Data is verified to contain ages only in the range 15-85, but for best practices, future proof it anyway.
        age_str = "<15"
    elif (15 <= age) and (age <= 24):
        age_str = '15-24'
    elif (25 <= age) and (age <= 34):
        age_str = '25-34'
    elif (35 <= age) and (age <= 44):
        age_str = '35-44'
    elif (45 <= age) and (age <= 64):
        age_str = '45-64'
    else:
        age_str = '65+'

    return age_str


def create_demographic_profiles(summary):
    #find all columns containing activity codes like t010101, t010102
    activity_cols = [
        c for c in summary.columns
        if c.startswith('t') and c[1:].isdigit()
    ]
    #select respondent information and activity columns needed for demographics
    fields = [
        'TUCASEID', 'TEAGE', 'TESEX', 'TELFS',
        'TUFINLWGT', 'PTDTRACE', 'PEHSPNON', 'PEEDUCA'
    ]

    #filter df to only have selected columns
    df = summary[fields + activity_cols].copy()

    df = df[
        (df[['TUCASEID', 'TEAGE', 'TESEX', 'TELFS', 'TUFINLWGT']] >= 0)
        .all(axis=1)
    ]

    #group by age
    df['age_group'] = df['TEAGE'].map(age_group)
    
    #clean and change tesex name column name to gender
    df['gender'] = df['TESEX'].map({
        1: 'Male',
        2: 'Female'
    })
    #change and clean employment telfs code
    df['employment'] = df['TELFS'].map({
        1: 'employed',
        2: 'employed',
        3: 'unemployed',
        4: 'unemployed',
        5: 'not_in_labor_force'
    })

    #convert race codes into easy to digest labels
    race_labels = {
        1: 'White alone',
        2: 'Black alone',
        3: 'American Indian or Alaska Native alone',
        4: 'Asian alone',
        5: 'Native Hawaiian or Pacific Islander alone'
    }

    df['race'] = df['PTDTRACE'].map(race_labels)

    #Group multi-race responses into one
    df.loc[df['PTDTRACE'].between(6, 21), 'race'] = 'Two or more races'

    #if missing or not a properly listed race fill it by default as not reported
    df['race'] = df['race'].fillna('Not reported')

    #change and clean ethnicity code for hispanic or latino pehspnon 
    df['ethnicity'] = df['PEHSPNON'].map({
        1: 'Hispanic or Latino',
        2: 'Not Hispanic or Latino'
    }).fillna('Not reported')

    #convert education codes into bigger broader categories
    def education_group(code):
        if 31 <= code <= 38:
            return 'Less than high school'
        if code == 39:
            return 'High school diploma or GED'
        if 40 <= code <= 42:
            return 'Some college or associate degree'
        if code == 43:
            return "Bachelor's degree"
        if 44 <= code <= 46:
            return 'Graduate or professional degree'
        return 'Not reported'

    df['education_level'] = df['PEEDUCA'].map(education_group)

    activity_names = [
        'sleeping', 'leisure', 'working', 'household', 'eating',
        'travel', 'personal_care', 'caregiving', 'education',
        'exercise', 'other'
    ]

    for activity in activity_names:
        #find detailed activity columns belonging to the curr. category
        codes = [
            code for code in activity_cols
            if encode_activity(code[1:]) == activity
        ]
        #add the minutes from those columns for each respondent
        df[activity] = df[codes].sum(axis=1) if codes else 0
    #output columns for demographics
    output_columns = [
        'TUFINLWGT', 'age_group', 'employment', 'gender',
        'race', 'ethnicity', 'education_level'
    ] + activity_names
    #rename survey weight code TUFINLWGT and save df as new csv
    df[output_columns].rename(
        columns={'TUFINLWGT': 'weight'}
    ).to_csv('../processed/demographic_profiles.csv', index=False)

"""
Demographic categories and their corresponding ATUS variable

| Dimension | Accepted Groups | ATUS variable
|---|---|
| overall | all | N/A
| age | 15-24, 25-34, 35-44, 45-64, 65+ | TEAGE
| sex | male, female | TESEX: male = 1, female = 2
| employment | employed, unemployed, not_in_labor_force | TELFS: employed = 1, 2; unemployed = 3, 4; not_in_labor_force = 5
| day_type | weekday, weekend | TUDIARYDAY = 1, 7; TRHOLIDAY encodes holiday
"""

def create_daily_summary(summary):
    # Drop all variables not needed for simplicity
    summary.drop(['TRYHHCHILD', 'PEEDUCA', 'PTDTRACE', 'PEHSPNON', 'GTMETSTA', 'TEMJOT', 'TRDPFTPT', 'TESCHENR', 'TESCHLVL', 'TRSPPRES', 'TESPEMPNOT', 'TRERNWA', 'TRCHILDNUM', 'TRSPFTPT', 'TEHRUSLT', 'TRTEC', 'TRTHH'], axis=1, inplace=True)
    # Filter out blank responses
    id_cols = ['TUCASEID', 'TEAGE', 'TESEX', 'TUFINLWGT', 'TELFS', 'TUDIARYDAY', 'TRHOLIDAY',]
    summary = summary[(summary[id_cols] >= 0).all(axis=1)]
    # Rotate into the proper shape
    summary = pd.melt(
        summary,
        id_vars = id_cols,
        var_name = 'activity',
        value_name = 'avg_minutes'
    )

    # Convert values of each var to string values for readability
    summary['activity'] = summary['activity'].map(lambda a: encode_activity(a[1:]))
    summary['TEAGE'] = summary['TEAGE'].map(age_group)
    summary['TESEX'] = summary['TESEX'].map({1: 'male', 2: 'female'})
    summary['day_type'] = (
        # Initially transform ints to bools so we can perform boolean logic to check whether holiday OR weekend
        summary['TUDIARYDAY'].map(lambda day: False if day in [1, 7] else True) | # Code weekday as true
        summary['TRHOLIDAY'].map({0: True, 1: False}) # Holidays are counted as weekends for consistency with BLS tables
    ).map({True: 'weekday', False: 'weekend'})
    summary['TELFS'] = summary['TELFS'].map({1: 'employed', 2: 'employed', 3: 'unemployed', 4: 'unemployed', 5: 'not_in_labor_force'})

    # Rename/drop columns so that our data are under proper column names for further processing
    summary.drop(['TUDIARYDAY', 'TRHOLIDAY'], axis=1, inplace=True)
    summary.rename(columns={'TEAGE': 'age', 'TESEX': 'sex', 'TELFS': 'employment'}, inplace=True)

    # Sum together time spent on activities with different codes that got mapped to the same name
    summary = summary.groupby(['TUCASEID', 'age', 'sex', 'TUFINLWGT', 'employment', 'day_type', 'activity'], as_index=False)['avg_minutes'].sum()

    # Compute weighted avg_minutes for each unique combination of dimension, group, and activity
    # activities = summary['activity'].unique()
    activities = ['sleeping', 'leisure', 'working', 'household', 'eating', 'travel', 'personal_care', 'caregiving', 'education', 'exercise', 'other'] # hard coded order found to make the best visualization
    rows = []
    for (d, g, a) in [(d, g,) + (a,) for d, g in [
        ('overall', 'all'), 
        ('age', '15-24'), ('age', '25-34'), ('age', '35-44'), ('age', '45-64'), ('age', '65+'), 
        ('sex', 'male'), ('sex', 'female'),
        ('employment', 'employed'), ('employment', 'unemployed'), ('employment', 'not_in_labor_force'), 
        ('day_type', 'weekday'), ('day_type', 'weekend')
    ] for a in activities]:
        # Filter to current demographic group and activity category
        subpop = summary[summary['activity'] == a]
        if d != 'overall':
            subpop = subpop[subpop[d] == g]

        sample_size = len(subpop)
        weighted_avg_minutes = (subpop['TUFINLWGT'] * subpop['avg_minutes']).sum() / subpop['TUFINLWGT'].sum()
        rows.append((d, g, a, weighted_avg_minutes, 
                    weighted_avg_minutes/60, # weighted hours 
                    weighted_avg_minutes/60 / 24 * 100, # Percentage of the 24-hour diary day
                    sample_size)
        )
    daily_summary = pd.DataFrame(rows, columns=['dimension', 'group', 'activity','avg_minutes', 'avg_hours', 'percentage', 'sample_size'])
    daily_summary.to_csv('daily_summary.csv', index=False)

def create_time_distribution(activity, summary):
    """
    time_distribtuion.csv variables and their corresponding ATUS variable

    | Column | Type | Description | variable name (dataset)
    |---|---|---|
    | dimension | String | Demographic comparison dimension | N/A
    | group | String | Population group | age: TEAGE (summary), sex: TESEX (summary), employment: TELFS (summary), weekday/weekend: TUDIARYDAY & TRHOLIDAY (summary)
    | minute | Integer | Minutes elapsed since 4:00 AM | TUSTARTTIM & TUSTOPTIME (activity)
    | activity | String | Activity identifier | TRCODE (activity)
    | percentage | Float | Survey-weighted percentage of respondents performing the activity at the specified time | TUFINLWGT (summary)
    | sample_size | Integer | Unweighted number of respondents in the group | N/A
    """
    # Merge in demograhpic variables from atussum
    id_cols = ['TUCASEID', 'TEAGE', 'TESEX', 'TUFINLWGT', 'TELFS', 'TUDIARYDAY', 'TRHOLIDAY',]
    df = pd.merge(activity, summary[id_cols], on='TUCASEID')
    # Filter out blank responses
    df = df[(df[id_cols] >= 0).all(axis=1)]

    # Convert values of each var to string values for readability
    df['TRCODE'] = df['TRCODE'].map(lambda a: encode_activity(str(a)))
    df['TEAGE'] = df['TEAGE'].map(age_group)
    df['TESEX'] = df['TESEX'].map({1: 'male', 2: 'female'})
    df['day_type'] = (
        # Initially transform ints to bools so we can perform boolean logic to check whether holiday OR weekend
        df['TUDIARYDAY'].map(lambda day: False if day in [1, 7] else True) | # Code weekday as true
        df['TRHOLIDAY'].map({0: True, 1: False}) # Holidays are counted as weekends for consistency with BLS tables
    ).map({True: 'weekday', False: 'weekend'})
    df['TELFS'] = df['TELFS'].map({1: 'employed', 2: 'employed', 3: 'unemployed', 4: 'unemployed', 5: 'not_in_labor_force'})
    # Convert time columns from string to minutes elapsed since 04:00:00
    df['TUSTARTTIM'] = (pd.to_timedelta(df['TUSTARTTIM']) - pd.Timedelta(hours = 4)) / pd.Timedelta(minutes = 1) % 1440
    df['TUSTOPTIME'] = (pd.to_timedelta(df['TUSTOPTIME']) - pd.Timedelta(hours = 4)) / pd.Timedelta(minutes = 1) % 1440

    # Rename/drop columns so that our data are under proper column names for further processing
    df.drop(['TUDIARYDAY', 'TRHOLIDAY'], axis=1, inplace=True)
    df.rename(columns={'TRCODE': 'activity', 'TEAGE': 'age', 'TESEX': 'sex', 'TELFS': 'employment'}, inplace=True)

    # Compute percentage for each unique combination of dimension, group, and activity at each minute marker
    activities = df['activity'].unique()

    rows = []
    for (d, g, m, a) in [(d, g, m) + (a,) for d, g in [
        ('overall', 'all'), 
        ('age', '15-24'), ('age', '25-34'), ('age', '35-44'), ('age', '45-64'), ('age', '65+'), 
        ('sex', 'male'), ('sex', 'female'),
        ('employment', 'employed'), ('employment', 'unemployed'), ('employment', 'not_in_labor_force'), 
        ('day_type', 'weekday'), ('day_type', 'weekend')
    ] for m in range(0, 1426, 15) for a in activities]:
        # Filter to current timeframe
        fullpop = df[(df['TUSTARTTIM'] <= m) & (df['TUSTOPTIME'] >= m)]
        # Filter to current demographic group and activity category
        if d != 'overall':
            fullpop = fullpop[fullpop[d] == g]
        subpop = fullpop[fullpop['activity'] == a]

        sample_size = len(subpop)
        weighted_percentage = subpop['TUFINLWGT'].sum() / fullpop['TUFINLWGT'].sum() if len(fullpop) > 0 else 0
        rows.append((d, g, m, a, 
                    weighted_percentage, 
                    sample_size)
        )
    time_distribution = pd.DataFrame(rows, columns=['dimension', 'group', 'minute', 'activity', 'percentage', 'sample_size'])
    time_distribution.to_csv('time_distribution.csv', index=False)


create_demographic_profiles(summary)
create_daily_summary(summary)
create_time_distribution(activity, summary)
