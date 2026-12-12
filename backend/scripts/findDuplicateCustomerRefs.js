
require("dotenv").config();

const mongoose = require("mongoose");

const findDuplicates = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("Connected to MongoDB.");

        const db = mongoose.connection.db;
        const customers = db.collection("customers");

        const duplicates = await customers.aggregate([
            {
                $group: {
                    _id: "$customerRef",
                    count: { $sum: 1 },
                    records: {
                        $push: {
                            id: "$_id",
                            customerName: "$customerName",
                            customerRef: "$customerRef",
                            company: "$company"
                        }
                    }
                }
            },
            {
                $match: {
                    count: { $gt: 1 }
                }
            }
        ]).toArray();

        console.log("\nDuplicate customer references:");

        if (duplicates.length === 0) {
            console.log("No duplicate references found.");
        } else {
            duplicates.forEach((duplicate) => {
                console.log("\nCustomer reference:", duplicate._id ?? "(missing)");
                console.log("Occurrences:", duplicate.count);

                duplicate.records.forEach((record) => {
                    console.log({
                        id: record.id.toString(),
                        customerName: record.customerName,
                        customerRef: record.customerRef
                    });
                });
            });
        }

        console.log("\nDuplicate groups found:", duplicates.length);

    } catch (error) {
        console.error("Inspection failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("\nMongoDB connection closed.");
    }
};

findDuplicates();
