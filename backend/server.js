
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173"
    })
);

app.use(express.json());

// Routes
const predictionRoutes = require("./routes/predictionRoutes");
const customerRoutes = require("./routes/customerRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const authRoutes = require("./routes/authRoutes");

const { protect } = require("./middleware/authMiddleware");

// Authentication routes
app.use("/auth", authRoutes);

// Temporary protected endpoint for testing authentication
app.get("/auth/me", protect, (req, res) => {
    res.status(200).json({
        message: "Authentication successful!",
        user: req.user
    });
});

// Public health-check endpoints
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to ChurnIQ Backend",
        status: "Running"
    });
});

app.get("/health", (req, res) => {
    res.json({
        status: "healthy"
    });
});

// Protected application routes
app.use("/", predictionRoutes);
app.use("/customers", customerRoutes);
app.use("/analytics", analyticsRoutes);

// Database connection
const connectDB = require("./config/db");

const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`ChurnIQ backend running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
