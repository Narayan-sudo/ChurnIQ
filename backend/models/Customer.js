
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
    {
        customerName: {
            type: String,
            required: [true, "Customer name is required"],
            trim: true,
            maxlength: 100
        },

        customerRef: {
            type: String,
            required: [true, "Customer ID is required"],
            trim: true,
            uppercase: true,
            maxlength: 50
        },

        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true,
            index: true
        },

        CreditScore: {
            type: Number,
            required: true,
            min: 300,
            max: 850
        },

        Geography: {
            type: String,
            required: true,
            enum: ["France", "Spain", "Germany"]
        },

        Gender: {
            type: String,
            required: true,
            enum: ["Male", "Female"]
        },

        Age: {
            type: Number,
            required: true,
            min: 1,
            max: 100
        },

        Tenure: {
            type: Number,
            required: true,
            min: 0,
            max: 10
        },

        Balance: {
            type: Number,
            required: true,
            min: 0
        },

        NumOfProducts: {
            type: Number,
            required: true,
            min: 1,
            max: 4
        },

        EstimatedSalary: {
            type: Number,
            required: true,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

// Customer IDs must be unique within each company,
// not globally across ChurnIQ.
customerSchema.index(
    { company: 1, customerRef: 1 },
    { unique: true }
);

const Customer = mongoose.model("Customer", customerSchema);

module.exports = Customer;
