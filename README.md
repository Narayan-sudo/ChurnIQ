# ChurnIQ — Customer Churn Prediction Platform

ChurnIQ is a full-stack customer churn prediction and analytics platform designed to help businesses identify customers who are at risk of leaving.

The platform combines a machine learning model with a web-based dashboard, allowing businesses to manage customer records, generate churn predictions, upload customer data in bulk, and monitor churn patterns through analytics.

The project focuses on making machine learning-based churn analysis more accessible to businesses through an integrated application rather than requiring users to interact directly with ML notebooks or scripts.

## Features

### Customer Management
- Company registration and authenticated access.
- Add, view, search, filter, update, and delete customer records.
- Customer records are associated with their respective companies.
- Paginated customer listing.

### Churn Prediction
- Individual customer churn prediction.
- Churn probability estimation.
- Prediction history and model version tracking.
- Bulk customer upload through Excel files.
- Individual results for successful and failed bulk predictions.

### Analytics Dashboard
- Overall customer and prediction statistics.
- Customer segmentation.
- Churn-risk distribution.
- Prediction trends and visual analytics.

### Security and Data Isolation
- JWT-based authentication.
- Password hashing.
- Company-level data isolation.
- Authenticated API routes.
- Company ownership enforced by the backend.

## Dataset

This project uses the Bank Customer Churn dataset (`Churn_Modelling.csv`), sourced from Kaggle.

- **Dataset:** [Churn_Modelling.csv – Kaggle](https://www.kaggle.com/datasets/aakash50897/churn-modellingcsv)
- **Records:** 10,000 customers
- **Target column:** `Exited`
- **Target encoding:** `0` = Retained, `1` = Churned

The dataset is used for educational and experimental purposes. It does not represent actual customer records from a verified bank.

The raw dataset is not included in this repository. Download it from Kaggle and place it in the location specified in the project setup instructions.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Machine Learning API | Python, FastAPI |
| ML Libraries | Scikit-learn, NumPy, Pandas, Joblib |
| Authentication | JSON Web Tokens, bcryptjs |
| Data Upload | XLSX |

## Architecture

The application consists of three main services:

1. **Frontend:** React application providing the user interface and analytics dashboard.
2. **Backend:** Express REST API handling authentication, customer management, predictions, and database operations.
3. **ML Service:** FastAPI application loading the trained churn prediction pipeline and returning predictions.

The frontend communicates with the Express backend. The backend sends customer features to the FastAPI service, receives predictions, and stores the results in MongoDB.

## Machine Learning Model

ChurnIQ uses a trained Scikit-learn classification pipeline for customer churn prediction.

The model uses customer attributes such as:

- Credit score
- Geography
- Gender
- Age
- Tenure
- Account balance
- Number of products
- Estimated salary

### Model Evaluation

| Metric | Result |
|---|---:|
| Accuracy | 85.30% |
| Precision | 72.33% |
| Recall | 44.96% |
| F1-score | 55.45% |
| ROC-AUC | 85.35% |

**Important:** The model has a recall of 44.96%, meaning it does not identify every customer who actually churns. Predictions should be treated as decision-support signals, not definitive conclusions.

The model was developed using a customer churn dataset. Its evaluation results should not be interpreted as proof of performance on every business or customer population.

## Project Structure

```text
ChurnIQ/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── ml-service/
│   ├── app/
│   ├── artifacts/
│   ├── notebooks/
│   └── requirements.txt
│
└── README.md
```

## Local Setup

### Prerequisites

Install the following:

- Node.js and npm
- Python
- MongoDB Community Server or a MongoDB Atlas database
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd ChurnIQ
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a template.

Configure the following variables:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/churniq
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
ML_SERVICE_URL=http://127.0.0.1:8000
```

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`.

### 3. Start the machine learning service

Open a separate terminal from the project root:

```bash
cd ml-service
python -m venv .venv
```

Activate the environment.

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start FastAPI:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The ML API runs at `http://127.0.0.1:8000`.

API documentation is available at:

`http://127.0.0.1:8000/docs`

### 4. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite, usually:

`http://localhost:5173`

The Vite development server proxies `/api` requests to the Express backend.

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Express server port |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `JWT_EXPIRES_IN` | JWT token expiration |
| `ML_SERVICE_URL` | FastAPI service address |

Never commit actual `.env` files, credentials, database connection strings containing passwords, or private keys.

## Important Notes

- The trained model artifact is included in the repository.
- The raw training dataset is not included. Refer to the original dataset source before reproducing model training.
- The frontend development proxy is configured for local development.
- The backend and ML service must both be running for churn predictions to work.
- The application currently provides a local development setup; production deployment requires additional configuration and security hardening.

## Future Improvements

- Production deployment and automated CI/CD.
- Improved churn recall and probability calibration.
- Model monitoring and periodic retraining.
- More advanced customer segmentation.
- Automated customer retention recommendations.
- Database transaction support for multi-document operations.
- Comprehensive automated integration and security testing.

## Project Status

ChurnIQ is a portfolio project demonstrating the integration of machine learning, REST APIs, database management, authentication, and full-stack web development.

It is not currently presented as a validated production-grade churn prediction solution.

## Author

Developed as a full-stack machine learning project exploring practical applications of customer churn prediction and analytics.