
const express = require("express");

const Customer = require("../models/Customer");
const Prediction = require("../models/Prediction");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All customer routes require authentication.
router.use(protect);


// GET ALL CUSTOMERS — Search, filtering and pagination
router.get("/", async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                message: "Invalid page or limit."
            });
        }

        const skip = (page - 1) * limit;

        // Every query is restricted to the authenticated user's company.
        const filter = {
            company: req.user.companyId
        };

        // Search customer name, customer ID, geography and gender.
        const searchInput = String(req.query.search || "").trim();

        if (searchInput) {
            const search = searchInput.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { customerName: { $regex: search, $options: "i" } },
                { customerRef: { $regex: search, $options: "i" } },
                { Geography: { $regex: search, $options: "i" } },
                { Gender: { $regex: search, $options: "i" } }
            ];
        }

        if (req.query.geography) {
            filter.Geography = req.query.geography;
        }

        if (req.query.gender) {
            filter.Gender = req.query.gender;
        }

        const minAge = req.query.minAge === undefined
            ? undefined : Number(req.query.minAge);

        const maxAge = req.query.maxAge === undefined
            ? undefined : Number(req.query.maxAge);

        if (
            (minAge !== undefined &&
                (!Number.isFinite(minAge) || minAge < 1 || minAge > 100)) ||
            (maxAge !== undefined &&
                (!Number.isFinite(maxAge) || maxAge < 1 || maxAge > 100)) ||
            (minAge !== undefined && maxAge !== undefined && minAge > maxAge)
        ) {
            return res.status(400).json({
                message: "Invalid age range."
            });
        }

        if (minAge !== undefined || maxAge !== undefined) {
            filter.Age = {};

            if (minAge !== undefined) filter.Age.$gte = minAge;
            if (maxAge !== undefined) filter.Age.$lte = maxAge;
        }

        const [customers, totalCustomers] = await Promise.all([
            Customer.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Customer.countDocuments(filter)
        ]);

        res.status(200).json({
            customers,
            pagination: {
                currentPage: page,
                limit,
                totalCustomers,
                totalPages: Math.ceil(totalCustomers / limit)
            }
        });

    } catch (error) {
        console.error("Get customers error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve customers."
        });
    }
});


// GET ONE CUSTOMER — Company restricted
router.get("/:id", async (req, res) => {
    try {
        const customer = await Customer.findOne({
            _id: req.params.id,
            company: req.user.companyId
        });

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found."
            });
        }

        res.status(200).json(customer);

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid customer ID."
            });
        }

        console.error("Get customer error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve customer."
        });
    }
});


// GET CUSTOMER PREDICTION HISTORY — Company restricted
router.get("/:id/predictions", async (req, res) => {
    try {
        const customer = await Customer.findOne({
            _id: req.params.id,
            company: req.user.companyId
        });

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found."
            });
        }

        const predictions = await Prediction.find({
            customer: customer._id,
            company: req.user.companyId
        }).sort({
            predictedAt: -1
        });

        res.status(200).json({
            customerId: customer._id,
            customerRef: customer.customerRef,
            count: predictions.length,
            predictions
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid customer ID."
            });
        }

        console.error("Prediction history error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve prediction history."
        });
    }
});


// UPDATE CUSTOMER — Company restricted
router.put("/:id", async (req, res) => {
    try {
        const allowedFields = [
            "customerName",
            "customerRef",
            "CreditScore",
            "Geography",
            "Gender",
            "Age",
            "Tenure",
            "Balance",
            "NumOfProducts",
            "EstimatedSalary"
        ];

        const updates = {};

        // Only allow fields defined in the customer schema.
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update."
            });
        }

        const customer = await Customer.findOneAndUpdate(
            {
                _id: req.params.id,
                company: req.user.companyId
            },
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found."
            });
        }

        return res.status(200).json({
            message: "Customer updated successfully.",
            customer
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid customer ID or field value."
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: "This customer ID already exists in your company."
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error("Update customer error:", error.message);

        return res.status(500).json({
            message: "Unable to update customer."
        });
    }
});


// DELETE CUSTOMER — Company restricted
router.delete("/:id", async (req, res) => {
    try {
        const customer = await Customer.findOne({
            _id: req.params.id,
            company: req.user.companyId
        });

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found."
            });
        }

        // Remove the customer's prediction history first.
        await Prediction.deleteMany({
            customer: customer._id,
            company: req.user.companyId
        });

        await Customer.deleteOne({
            _id: customer._id,
            company: req.user.companyId
        });

        return res.status(200).json({
            message: "Customer and associated prediction history deleted successfully."
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid customer ID."
            });
        }

        console.error("Delete customer error:", error.message);

        return res.status(500).json({
            message: "Unable to delete customer."
        });
    }
});



module.exports = router;
