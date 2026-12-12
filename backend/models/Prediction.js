
const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true
        },

        // Every prediction belongs to a company.
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true,
            index: true
        },

        prediction: {
            type: Number,
            required: true,
            enum: [0, 1]
        },

        status: {
            type: String,
            required: true,
            enum: ["Retained", "Churn"]
        },

        churnProbability: {
            type: Number,
            required: true,
            min: 0,
            max: 1
        },

        modelVersion: {
            type: String,
            required: true
        },

        predictedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

const Prediction = mongoose.model("Prediction", predictionSchema);

module.exports = Prediction;
