require("dotenv").config();

const mongoose = require("mongoose");

const inspectIndexes = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("Connected to MongoDB.");

        const db = mongoose.connection.db;

        const collections = ["customers", "predictions"];

        for (const collectionName of collections) {
            console.log(`\n========== ${collectionName.toUpperCase()} INDEXES ==========`);

            const indexes = await db
                .collection(collectionName)
                .indexes();

            indexes.forEach((index) => {
                console.log({
                    name: index.name,
                    key: index.key,
                    unique: index.unique ?? false,
                    sparse: index.sparse ?? false
                });
            });
        }

        console.log("\nIndex inspection completed.");

    } catch (error) {
        console.error("Inspection failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("\nMongoDB connection closed.");
    }
};

inspectIndexes();