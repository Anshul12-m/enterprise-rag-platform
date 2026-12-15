const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const createAuditLog = require(
    "../services/auditLogService"
);
// Register User
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
             role: "employee",

    organizationId: null,

    departmentId: null,

    status: "active"
        });

        res.status(201).json({
            message: "User registered successfully",
            userId: user._id
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed"
        });
    }
};

// Login User
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            await createAuditLog({

    organizationId: user.organizationId,

    userId: user._id,

    action: "LOGIN_FAILED",

    resource: "Authentication",

    status: "failed",

    ipAddress: req.ip,

    method: req.method,

    metadata: {
        reason: "Invalid credentials"
    }

});
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        if (user.status !== "active") {

    return res.status(403).json({

        message: "Your account has been deactivated"

    });

}

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );
        await createAuditLog({

    organizationId: user.organizationId,

    userId: user._id,

    action: "LOGIN_SUCCESS",

    resource: "Authentication",

    resourceId: user._id.toString(),

    status: "success",

    ipAddress: req.ip,

    method: req.method

});

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed"
        });
    }
};
const getProfile = (req, res) => {
    res.status(200).json({
        user: req.user
    });
};
module.exports = { register,login,getProfile };