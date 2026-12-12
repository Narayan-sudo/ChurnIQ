
require("dotenv").config();

const mongoose = require("mongoose");

const verifyOwnership = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const predictions = mongoose.connection.db.collection("predictions");

        const total = await predictions.countDocuments();

        const withCompany = await predictions.countDocuments({
            company: { $exists: true, $ne: null }
        });

        const withoutCompany = await predictions.countDocuments({
            $or: [
                { company: { $exists: false } },
                { company: null }
            ]
        });

        console.log("Total predictions:", total);
        console.log("With company:", withCompany);
        console.log("Without company:", withoutCompany);

        if (total !== withCompany || withoutCompany !== 0) {
            throw new Error("Prediction ownership verification failed.");
        }

        console.log("\nPrediction ownership verified!");

    } catch (error) {
        console.error("Verification failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
    }
};

verifyOwnership();
