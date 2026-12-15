const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Add Employee
const addEmployee = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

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

        const allowedRoles = [
            "employee",
            "knowledge_manager"
        ];

        const selectedRole = role || "employee";

        if (!allowedRoles.includes(selectedRole)) {
            return res.status(400).json({
                message: "Invalid role"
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
            role: selectedRole,
            organizationId: req.user.organizationId
        });

        res.status(201).json({
            message: "Employee added successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to add employee"
        });
    }
};

// Get All Employees of Own Organization
const getEmployees = async (req, res) => {
    try {
        const users = await User.find({
            organizationId: req.user.organizationId
        }).select("-password");

        res.status(200).json(users);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch employees"
        });
    }
};

module.exports = {
    addEmployee,
    getEmployees
};