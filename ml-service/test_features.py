from app.feature_engineering import engineer_features

sample_customer = {
    "CreditScore": 650,
    "Geography": "France",
    "Gender": "Male",
    "Age": 40,
    "Tenure": 3,
    "Balance": 50000.0,
    "NumOfProducts": 2,
    "EstimatedSalary": 60000.0
}

result = engineer_features(sample_customer)

print(result)
print("\nShape:", result.shape)
print("\nColumns:", result.columns.tolist())