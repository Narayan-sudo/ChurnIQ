
const express = require("express");
const mongoose = require("mongoose");

const Customer = require("../models/Customer");
const Prediction = require("../models/Prediction");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All analytics endpoints require authentication.
router.use(protect);

// =============================================
// COMPANY-SCOPED CUSTOMER LOOKUP
// =============================================

const customerLookup = {
    $lookup: {
        from: "customers",
        let: {
            customerId: "$customer",
            companyId: "$company"
        },
        pipeline: [
            {
                $match: {
                    $expr: {
                        $and: [
                            { $eq: ["$_id", "$$customerId"] },
                            { $eq: ["$company", "$$companyId"] }
                        ]
                    }
                }
            }
        ],
        as: "customer"
    }
};

// =============================================
// SUMMARY ANALYTICS
// =============================================

router.get("/summary", async (req, res) => {
    try {
        const companyId = req.user.companyId;

        const [
            totalCustomers,
            totalPredictions,
            churnPredictions,
            retainedPredictions
        ] = await Promise.all([
            Customer.countDocuments({ company: companyId }),
            Prediction.countDocuments({ company: companyId }),
            Prediction.countDocuments({
                company: companyId,
                prediction: 1
            }),
            Prediction.countDocuments({
                company: companyId,
                prediction: 0
            })
        ]);

        const churnRate = totalPredictions > 0
            ? (churnPredictions / totalPredictions) * 100
            : 0;

        res.status(200).json({
            totalCustomers,
            totalPredictions,
            churnPredictions,
            retainedPredictions,
            churnRate: Number(churnRate.toFixed(2))
        });

    } catch (error) {
        console.error("Analytics summary error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve analytics summary.",
            error: error.message
        });
    }
});

// =============================================
// CUSTOMER SEGMENTATION
// =============================================

router.get("/segmentation", async (req, res) => {
    try {
        const companyId = new mongoose.Types.ObjectId(
            req.user.companyId
        );

        const companyMatch = {
            $match: { company: companyId }
        };

        const [geography, gender, ageGroups] = await Promise.all([

            // Geography-wise churn and retention.
            Prediction.aggregate([
                companyMatch,
                customerLookup,
                { $unwind: "$customer" },
                {
                    $group: {
                        _id: "$customer.Geography",
                        total: { $sum: 1 },
                        churned: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$prediction", 1] },
                                    1,
                                    0
                                ]
                            }
                        },
                        retained: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$prediction", 0] },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                },
                { $sort: { _id: 1 } }
            ]),

            // Gender-wise churn and retention.
            Prediction.aggregate([
                companyMatch,
                customerLookup,
                { $unwind: "$customer" },
                {
                    $group: {
                        _id: "$customer.Gender",
                        total: { $sum: 1 },
                        churned: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$prediction", 1] },
                                    1,
                                    0
                                ]
                            }
                        },
                        retained: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$prediction", 0] },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                },
                { $sort: { _id: 1 } }
            ]),

            // Age-group segmentation.
            Prediction.aggregate([
                companyMatch,
                customerLookup,
                { $unwind: "$customer" },
                {
                    $addFields: {
                        ageGroup: {
                            $switch: {
                                branches: [
                                    {
                                        case: {
                                            $lt: ["$customer.Age", 25]
                                        },
                                        then: "18-24"
                                    },
                                    {
                                        case: {
                                            $lt: ["$customer.Age", 35]
                                        },
                                        then: "25-34"
                                    },
                                    {
                                        case: {
                                            $lt: ["$customer.Age", 45]
                                        },
                                        then: "35-44"
                                    },
                                    {
                                        case: {
                                            $lt: ["$customer.Age", 55]
                                        },
                                        then: "45-54"
                                    }
                                ],
                                default: "55+"
                            }
                        }
                    }
                },
                {
                    $group: {
                        _id: "$ageGroup",
                        total: { $sum: 1 },
                        churned: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$prediction", 1] },
                                    1,
                                    0
                                ]
                            }
                        },
                        retained: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$prediction", 0] },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                },
                { $sort: { _id: 1 } }
            ])
        ]);

        res.status(200).json({
            geography,
            gender,
            ageGroups
        });

    } catch (error) {
        console.error("Segmentation analytics error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve customer segmentation.",
            error: error.message
        });
    }
});

// =============================================
// CHURN PROBABILITY DISTRIBUTION
// =============================================

router.get("/risk-distribution", async (req, res) => {
    try {
        const companyId = new mongoose.Types.ObjectId(
            req.user.companyId
        );

        const distribution = await Prediction.aggregate([
            {
                $match: {
                    company: companyId
                }
            },
            {
                $group: {
                    _id: {
                        $switch: {
                            branches: [
                                {
                                    case: {
                                        $lt: ["$churnProbability", 0.30]
                                    },
                                    then: "Low"
                                },
                                {
                                    case: {
                                        $lt: ["$churnProbability", 0.60]
                                    },
                                    then: "Medium"
                                }
                            ],
                            default: "High"
                        }
                    },
                    count: { $sum: 1 }
                }
            }
        ]);

        const order = ["Low", "Medium", "High"];

        const formattedDistribution = order.map((level) => ({
            level,
            count: distribution.find(
                (item) => item._id === level
            )?.count || 0
        }));

        res.status(200).json({
            distribution: formattedDistribution
        });

    } catch (error) {
        console.error("Risk distribution error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve risk distribution.",
            error: error.message
        });
    }
});

// =============================================
// DAILY PREDICTION TRENDS - LAST 30 DAYS
// =============================================

router.get("/trends", async (req, res) => {
    try {
        const companyId = new mongoose.Types.ObjectId(
            req.user.companyId
        );

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 29);
        startDate.setHours(0, 0, 0, 0);

        const trends = await Prediction.aggregate([
            {
                $match: {
                    company: companyId,
                    predictedAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$predictedAt"
                        }
                    },
                    total: { $sum: 1 },
                    churned: {
                        $sum: {
                            $cond: [
                                { $eq: ["$prediction", 1] },
                                1,
                                0
                            ]
                        }
                    },
                    retained: {
                        $sum: {
                            $cond: [
                                { $eq: ["$prediction", 0] },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.status(200).json({
            trends
        });

    } catch (error) {
        console.error("Prediction trends error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve prediction trends.",
            error: error.message
        });
    }
});

module.exports = router;
