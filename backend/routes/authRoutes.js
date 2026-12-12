
const express = require("express");
const jwt = require("jsonwebtoken");
const { protect } = require("../middleware/authMiddleware");

const Company = require("../models/Company");
const User = require("../models/User");

const router = express.Router();

// Generate JWT token
const generateToken = (user) => {
    return jwt.sign(
        {
            userId: user._id,
            companyId: user.company,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );
};

// Register a new company and its admin
router.post("/register", async (req, res) => {
    let company;

    try {
        const {
            companyName,
            companyEmail,
            name,
            email,
            password
        } = req.body;

        if (
            !companyName ||
            !companyEmail ||
            !name ||
            !email ||
            !password
        ) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedCompanyEmail = companyEmail.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "A user with this email already exists."
            });
        }

        const existingCompany = await Company.findOne({
            email: normalizedCompanyEmail
        });

        if (existingCompany) {
            return res.status(409).json({
                message: "A company with this email already exists."
            });
        }

        company = await Company.create({
            name: companyName,
            email: normalizedCompanyEmail
        });

        const user = await User.create({
            name,
            email: normalizedEmail,
            password,
            company: company._id,
            role: "admin"
        });

        const token = generateToken(user);

        return res.status(201).json({
            message: "Company registered successfully.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                company: {
                    id: company._id,
                    name: company.name
                }
            }
        });

    } catch (error) {
        // Avoid leaving an empty company if user creation fails
        if (company) {
            await Company.findByIdAndDelete(company._id);
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: "This email is already registered."
            });
        }

        console.error("Registration error:", error.message);

        return res.status(500).json({
            message: "Registration failed."
        });
    }
});

// Login an existing user
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                message: "This user account is inactive."
            });
        }

        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const company = await Company.findById(user.company);

        if (!company || company.status !== "active") {
            return res.status(403).json({
                message: "This company account is unavailable."
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                company: {
                    id: company._id,
                    name: company.name
                }
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Login failed."
        });
    }

});


// Get currently authenticated user
router.get("/me", protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .select("name email role company");

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const company = await Company.findById(user.company)
            .select("name email status");

        if (!company || company.status !== "active") {
            return res.status(403).json({
                message: "Company account is unavailable."
            });
        }

        return res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                company: {
                    id: company._id,
                    name: company.name
                }
            }
        });

    } catch (error) {
        console.error("Get current user error:", error.message);

        return res.status(500).json({
            message: "Unable to retrieve user information."
        });
    }
});


module.exports = router;
