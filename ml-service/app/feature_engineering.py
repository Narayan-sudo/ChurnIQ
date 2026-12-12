import pandas as pd


def engineer_features(customer):

    # Calculate Salary to Balance Ratio
    salary_to_balance_ratio = (
        customer["EstimatedSalary"] /
        (customer["Balance"] + 1e-5)
    )

    # Create Age Group
    age_bins = [0, 25, 35, 45, 55, 65, 100]
    age_labels = ["<25", "25-34", "35-44", "45-54", "55-64", "65+"]

    age_group = pd.cut(
        [customer["Age"]],
        bins=age_bins,
        labels=age_labels
    )[0]

    # Create Tenure Bucket
    tenure_bins = [-1, 2, 5, 10]
    tenure_labels = ["0-2", "3-5", "6-10"]

    tenure_bucket = pd.cut(
        [customer["Tenure"]],
        bins=tenure_bins,
        labels=tenure_labels
    )[0]

    # Create High Balance Flag
    high_balance_flag = int(customer["Balance"] > 100000)

    # Prepare model input
    features = {
        "Age": customer["Age"],
        "Balance": customer["Balance"],
        "CreditScore": customer["CreditScore"],
        "EstimatedSalary": customer["EstimatedSalary"],
        "NumOfProducts": customer["NumOfProducts"],
        "SalaryToBalanceRatio": salary_to_balance_ratio,
        "Tenure": customer["Tenure"],
        "Gender": customer["Gender"],
        "Geography": customer["Geography"],
        "AgeGroup": age_group,
        "tenure_bucket": tenure_bucket,
        "HighBalanceFlag": high_balance_flag
    }

    return pd.DataFrame([features])