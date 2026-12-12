
from pathlib import Path

import joblib
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from app.feature_engineering import engineer_features


# Load the trained model once when the API starts
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "artifacts" / "best_churn_pipeline_v2.pkl"

model = joblib.load(MODEL_PATH)

app = FastAPI(
    title="ChurnIQ API",
    description="Customer Churn Prediction Service",
    version="1.0.0"
)


# Define the customer input structure
class Customer(BaseModel):
    CreditScore: int = Field(ge=300, le=850)
    Geography: str
    Gender: str
    Age: int = Field(gt=0, le=100)
    Tenure: int = Field(ge=0, le=10)
    Balance: float = Field(ge=0)
    NumOfProducts: int = Field(ge=1, le=4)
    EstimatedSalary: float = Field(ge=0)


@app.get("/")
def home():
    return {
        "message": "Welcome to ChurnIQ API",
        "status": "Running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "model_loaded": model is not None
    }


@app.post("/predict")
def predict_churn(customer: Customer):

    try:
        # Convert customer data into a dictionary
        customer_data = customer.model_dump()

        # Generate the 12 model features
        features = engineer_features(customer_data)

        # Predict churn class and probability
        prediction = int(model.predict(features)[0])
        probability = float(model.predict_proba(features)[0][1])

        return {
            "prediction": prediction,
            "status": "Churn" if prediction == 1 else "Retained",
            "churn_probability": round(probability, 4)
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )
