require("dotenv").config();

const mongoose = require("mongoose");

const inspectCustomers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("Connected to MongoDB.");

        const db = mongoose.connection.db;
        const customers = db.collection("customers");

        const incompleteCustomers = await customers.find({
            _id: {
                $in: [
                    new mongoose.Types.ObjectId("6b169c5ace3ab6228dce1c81"),
                    new mongoose.Types.ObjectId("6b169c5ace3ab6228dce1c83"),
                    new mongoose.Types.ObjectId("6b169c5ace3ab6228dce1c85"),
                    new mongoose.Types.ObjectId("6b169c5ace3ab6228dce1c87")
                ]
            }
        }).toArray();

        console.log("\nIncomplete customer documents:\n");

        incompleteCustomers.forEach((customer, index) => {
            console.log(`Customer ${index + 1}:`);
            console.log(JSON.stringify(customer, null, 4));
            console.log("----------------------------------");
        });

    } catch (error) {
        console.error("Inspection failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("\nMongoDB connection closed.");
    }
};

inspectCustomers();