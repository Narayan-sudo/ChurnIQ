require("dotenv").config();

const mongoose = require("mongoose");

const companyId = new mongoose.Types.ObjectId(
    "6b193c4a8af50185071a2788"
);

const incompleteCustomerIds = [
    "6b169c5ace3ab6228dce1c81",
    "6b169c5ace3ab6228dce1c83",
    "6b169c5ace3ab6228dce1c85",
    "6b169c5ace3ab6228dce1c87"
];

const repairCustomers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("Connected to MongoDB.");

        const customers = mongoose.connection.db.collection("customers");

        let repairedCount = 0;

        for (const id of incompleteCustomerIds) {
            const objectId = new mongoose.Types.ObjectId(id);
            const suffix = id.slice(-8).toUpperCase();

            const result = await customers.updateOne(
                {
                    _id: objectId,
                    company: companyId,
                    customerName: { $exists: false },
                    customerRef: { $exists: false }
                },
                {
                    $set: {
                        customerName: `Legacy Customer ${suffix}`,
                        customerRef: `LEGACY-${suffix}`
                    }
                }
            );

            if (result.modifiedCount === 1) {
                repairedCount++;

                console.log(`Repaired customer: ${id}`);
                console.log(`Name: Legacy Customer ${suffix}`);
                console.log(`Reference: LEGACY-${suffix}`);
            } else {
                console.log(`Not modified: ${id}`);
                console.log("Record may already be repaired or may not match the expected state.");
            }
        }

        console.log("\n========== REPAIR REPORT ==========");
        console.log("Records repaired:", repairedCount);
        console.log("Records expected:", incompleteCustomerIds.length);

        if (repairedCount !== incompleteCustomerIds.length) {
            throw new Error(
                "Not all records were repaired. Inspect the output before proceeding."
            );
        }

        console.log("\nCustomer repair completed successfully!");

    } catch (error) {
        console.error("\nRepair failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("\nMongoDB connection closed.");
    }
};

repairCustomers();