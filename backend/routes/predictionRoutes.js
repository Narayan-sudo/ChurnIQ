
const express = require("express");
const axios = require("axios");

const Customer = require("../models/Customer");
const Prediction = require("../models/Prediction");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const ML_SERVICE_URL =
    process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";
const MODEL_VERSION = "best_churn_pipeline_v2";

// All prediction routes require authentication.
router.use(protect);


// Fields accepted by the ML model.
const getModelInput = (customer) => ({
    CreditScore: customer.CreditScore,
    Geography: customer.Geography,
    Gender: customer.Gender,
    Age: customer.Age,
    Tenure: customer.Tenure,
    Balance: customer.Balance,
    NumOfProducts: customer.NumOfProducts,
    EstimatedSalary: customer.EstimatedSalary
});


const getErrorMessage = (error) => {
    if (error.code === 11000) {
        return "This Customer ID already exists. Please provide a unique ID.";
    }

    if (error.response?.data?.detail) {
        return typeof error.response.data.detail === "string"
            ? error.response.data.detail
            : JSON.stringify(error.response.data.detail);
    }

    return error.message || "An unexpected error occurred.";
};


// Escape special regex characters in user search input.
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// =============================================
// GET ALL PREDICTIONS
// =============================================

router.get("/predictions", async (req, res) => {
    try {
        const search = String(req.query.search || "").trim();
        const status = String(req.query.status || "").trim();

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );

        if (status && !["Churn", "Retained"].includes(status)) {
            return res.status(400).json({
                message: "Invalid status filter. Use Churn or Retained."
            });
        }

        // Restrict predictions to the authenticated company.
        const predictionFilter = {
            company: req.user.companyId
        };

        if (status) {
            predictionFilter.status = status;
        }

        // Search only customers belonging to this company.
        if (search) {
            const searchRegex = new RegExp(escapeRegex(search), "i");

            const matchingCustomers = await Customer.find({
                company: req.user.companyId,
                $or: [
                    { customerName: searchRegex },
                    { customerRef: searchRegex }
                ]
            }).select("_id");

            const customerIds = matchingCustomers.map(
                (customer) => customer._id
            );

            predictionFilter.customer = {
                $in: customerIds
            };
        }

        const skip = (page - 1) * limit;

        const [predictions, totalPredictions] = await Promise.all([
            Prediction.find(predictionFilter)
                .populate("customer", "customerName customerRef")
                .sort({ predictedAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Prediction.countDocuments(predictionFilter)
        ]);

        return res.status(200).json({
            predictions,
            pagination: {
                currentPage: page,
                limit,
                totalPredictions,
                totalPages: Math.ceil(totalPredictions / limit)
            }
        });

    } catch (error) {
        console.error("Get predictions error:", error.message);

        return res.status(500).json({
            message: "Unable to retrieve predictions."
        });
    }
});


// =============================================
// SINGLE CUSTOMER PREDICTION
// =============================================

router.post("/predict", async (req, res) => {
    let savedCustomer = null;

    try {
        const {
            customerName,
            customerRef,
            ...customerData
        } = req.body;

        if (!customerName?.trim()) {
            return res.status(400).json({
                message: "Customer name is required."
            });
        }

        if (!customerRef?.trim()) {
            return res.status(400).json({
                message: "Company-provided Customer ID is required."
            });
        }

        // Generate prediction using the ML service.
        const response = await axios.post(
            `${ML_SERVICE_URL}/predict`,
            getModelInput(customerData),
            { timeout: 30000 }
        );

        const result = response.data;

        // Save customer under the authenticated company.
        savedCustomer = await Customer.create({
            customerName: customerName.trim(),
            customerRef: customerRef.trim(),
            company: req.user.companyId,
            ...customerData
        });

        // Save prediction under the same company.
        const prediction = await Prediction.create({
            customer: savedCustomer._id,
            company: req.user.companyId,
            prediction: result.prediction,
            status: result.status,
            churnProbability: result.churn_probability,
            modelVersion: MODEL_VERSION
        });

        return res.status(201).json({
            message: "Customer added and prediction saved successfully.",
            customerId: savedCustomer._id,
            customerName: savedCustomer.customerName,
            customerRef: savedCustomer.customerRef,
            predictionId: prediction._id,
            prediction: result.prediction,
            status: result.status,
            churnProbability: result.churn_probability
        });

    } catch (error) {
        console.error("Single prediction error:", error.message);

        // Remove only the customer created by this request,
        // and only if it belongs to the authenticated company.
        if (savedCustomer) {
            try {
                await Customer.findOneAndDelete({
                    _id: savedCustomer._id,
                    company: req.user.companyId
                });
            } catch (cleanupError) {
                console.error(
                    "Customer cleanup failed:",
                    cleanupError.message
                );
            }
        }

        const statusCode = error.code === 11000 ? 409 : 500;

        return res.status(statusCode).json({
            message: "Unable to add customer and generate prediction.",
            error: getErrorMessage(error)
        });
    }
});


// =============================================
// BULK CUSTOMER PREDICTION
// =============================================

router.post("/predict/bulk", async (req, res) => {
    try {
        const { customers } = req.body;

        if (!Array.isArray(customers) || customers.length === 0) {
            return res.status(400).json({
                message: "Please provide a non-empty customers array."
            });
        }

        if (customers.length > 500) {
            return res.status(400).json({
                message: "A maximum of 500 customers can be processed at once."
            });
        }

        const results = [];

        let successful = 0;
        let failed = 0;

        for (const customerData of customers) {
            let savedCustomer = null;

            const {
                customerName,
                customerRef,
                rowNumber,
                ...modelData
            } = customerData;

            try {
                if (!customerName?.trim()) {
                    throw new Error("Customer name is required.");
                }

                if (!customerRef?.trim()) {
                    throw new Error("Customer ID is required.");
                }

                // Include company ownership during validation.
                const customerDocument = new Customer({
                    customerName: customerName.trim(),
                    customerRef: customerRef.trim(),
                    company: req.user.companyId,
                    ...modelData
                });

                await customerDocument.validate();

                // Request prediction from ML service.
                const response = await axios.post(
                    `${ML_SERVICE_URL}/predict`,
                    getModelInput(modelData),
                    { timeout: 30000 }
                );

                const predictionResult = response.data;

                // Save customer under authenticated company.
                savedCustomer = await Customer.create({
                    customerName: customerName.trim(),
                    customerRef: customerRef.trim(),
                    company: req.user.companyId,
                    ...modelData
                });

                // Save prediction under authenticated company.
                const prediction = await Prediction.create({
                    customer: savedCustomer._id,
                    company: req.user.companyId,
                    prediction: predictionResult.prediction,
                    status: predictionResult.status,
                    churnProbability: predictionResult.churn_probability,
                    modelVersion: MODEL_VERSION
                });

                successful++;

                results.push({
                    rowNumber,
                    customerName: savedCustomer.customerName,
                    customerRef: savedCustomer.customerRef,
                    customerId: savedCustomer._id,
                    predictionId: prediction._id,
                    prediction: predictionResult.prediction,
                    status: predictionResult.status,
                    churnProbability: predictionResult.churn_probability,
                    success: true
                });

            } catch (error) {
                console.error(
                    `Bulk prediction failed for row ${rowNumber}:`,
                    error.message
                );

                if (savedCustomer) {
                    try {
                        await Customer.findOneAndDelete({
                            _id: savedCustomer._id,
                            company: req.user.companyId
                        });
                    } catch (cleanupError) {
                        console.error(
                            "Bulk cleanup failed:",
                            cleanupError.message
                        );
                    }
                }

                failed++;

                results.push({
                    rowNumber,
                    customerName: customerName || "",
                    customerRef: customerRef || "",
                    success: false,
                    error: getErrorMessage(error)
                });
            }
        }

        return res.status(200).json({
            message: "Bulk prediction processing completed.",
            totalRecords: customers.length,
            successful,
            failed,
            results
        });

    } catch (error) {
        console.error("Bulk prediction error:", error.message);

        return res.status(500).json({
            message: "Unable to process bulk predictions.",
            error: error.message
        });
    }
});


module.exports = router;
