
require("dotenv").config();

const mongoose = require("mongoose");

const COMPANY_EMAIL = "company@example.com";

const migrateCompanyData = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("Connected to MongoDB.");

        const db = mongoose.connection.db;

        // Find the existing demo company
        const company = await db.collection("companies").findOne({
            email: COMPANY_EMAIL
        });

        if (!company) {
            throw new Error(
                `Company not found: ${COMPANY_EMAIL}`
            );
        }

        console.log("Company found:", company.name);
        console.log("Company ID:", company._id.toString());

        const customers = db.collection("customers");
        const predictions = db.collection("predictions");

        // Get initial document counts
        const customerCountBefore = await customers.countDocuments();
        const predictionCountBefore = await predictions.countDocuments();

        console.log("\nBefore migration:");
        console.log("Customers:", customerCountBefore);
        console.log("Predictions:", predictionCountBefore);

        // Assign company ownership to legacy customers
        const customerResult = await customers.updateMany(
            { company: { $exists: false } },
            {
                $set: {
                    company: company._id
                }
            }
        );

        // Assign company ownership to legacy predictions
        const predictionResult = await predictions.updateMany(
            { company: { $exists: false } },
            {
                $set: {
                    company: company._id
                }
            }
        );

        console.log("\nMigration updates:");
        console.log(
            "Customers updated:",
            customerResult.modifiedCount
        );

        console.log(
            "Predictions updated:",
            predictionResult.modifiedCount
        );

        // Verify that every existing record has company ownership
        const customersWithoutCompany = await customers.countDocuments({
            $or: [
                { company: { $exists: false } },
                { company: null }
            ]
        });

        const predictionsWithoutCompany = await predictions.countDocuments({
            $or: [
                { company: { $exists: false } },
                { company: null }
            ]
        });

        if (customersWithoutCompany > 0 || predictionsWithoutCompany > 0) {
            throw new Error(
                "Some records still do not have company ownership."
            );
        }

        // Check for duplicate customer IDs within the company
        const duplicateCustomerRefs = await customers.aggregate([
            {
                $match: {
                    company: company._id
                }
            },
            {
                $group: {
                    _id: "$customerRef",
                    count: { $sum: 1 }
                }
            },
            {
                $match: {
                    count: { $gt: 1 }
                }
            }
        ]).toArray();

        if (duplicateCustomerRefs.length > 0) {
            throw new Error(
                "Duplicate customer IDs found. Index migration stopped."
            );
        }

        // Inspect existing customer indexes
        const indexes = await customers.indexes();

        // Remove the old global unique customerRef index, if present
        for (const index of indexes) {
            const keys = Object.keys(index.key);

            const isOldCustomerRefIndex =
                keys.length === 1 &&
                index.key.customerRef === 1 &&
                index.unique === true;

            if (isOldCustomerRefIndex) {
                console.log("\nDropping old index:", index.name);

                await customers.dropIndex(index.name);
            }
        }

        // Create the new company-specific unique index
        await customers.createIndex(
            {
                company: 1,
                customerRef: 1
            },
            {
                unique: true,
                name: "company_1_customerRef_1"
            }
        );

        // Final verification
        const customerCountAfter = await customers.countDocuments();
        const predictionCountAfter = await predictions.countDocuments();

        const assignedCustomers = await customers.countDocuments({
            company: company._id
        });

        const assignedPredictions = await predictions.countDocuments({
            company: company._id
        });

        console.log("\n========== MIGRATION REPORT ==========");
        console.log("Company:", company.name);
        console.log("Company ID:", company._id.toString());

        console.log(
            `Customers: ${customerCountBefore} -> ${customerCountAfter}`
        );

        console.log(
            `Predictions: ${predictionCountBefore} -> ${predictionCountAfter}`
        );

        console.log("Customers assigned:", assignedCustomers);
        console.log("Predictions assigned:", assignedPredictions);

        console.log("Customers without company:", customersWithoutCompany);
        console.log("Predictions without company:", predictionsWithoutCompany);

        console.log("New compound index created successfully.");

        if (
            customerCountBefore !== customerCountAfter ||
            predictionCountBefore !== predictionCountAfter
        ) {
            throw new Error(
                "Document counts changed unexpectedly. Investigate before proceeding."
            );
        }

        console.log("\nMigration completed successfully!");

    } catch (error) {
        console.error("\nMigration failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
    }
};

migrateCompanyData();
