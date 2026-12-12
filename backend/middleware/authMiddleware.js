
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Company = require("../models/Company");

const protect = async (req, res, next) => {
    try {
        // Read the Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication required. Please log in."
            });
        }

        // Extract the JWT token
        const token = authHeader.split(" ")[1];

        // Verify token signature and expiration
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Fetch the user from the database
        const user = await User.findById(decoded.userId);

        if (!user || !user.isActive) {
            return res.status(401).json({
                message: "Your account is invalid or inactive."
            });
        }

        // Ensure the user's company matches the token
        if (user.company.toString() !== decoded.companyId) {
            return res.status(401).json({
                message: "Invalid authentication credentials."
            });
        }

        // Check whether the company is still active
        const company = await Company.findById(user.company);

        if (!company || company.status !== "active") {
            return res.status(403).json({
                message: "Your company account is unavailable."
            });
        }

        // Attach authenticated identity to the request
        req.user = {
            userId: user._id.toString(),
            companyId: company._id.toString(),
            role: user.role
        };

        next();

    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {
            return res.status(401).json({
                message: "Invalid or expired token. Please log in again."
            });
        }

        console.error("Authentication error:", error.message);

        return res.status(500).json({
            message: "Authentication failed."
        });
    }
};

module.exports = { protect };
