const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, "../../.env")
});

const mongoose = require("mongoose");

const bcrypt = require("bcryptjs");

const connectDB = require("../config/db");

const User = require("../models/User");


const createSuperAdmin = async () => {

    try {

        const name = process.env.SUPER_ADMIN_NAME;

        const email = process.env.SUPER_ADMIN_EMAIL
            ?.trim()
            .toLowerCase();

        const password = process.env.SUPER_ADMIN_PASSWORD;


        // Validate Environment Variables

        if (!name || !email || !password) {

            throw new Error(
                "Super Admin environment variables are missing"
            );

        }


        if (password.length < 12) {

            throw new Error(
                "Password must contain at least 12 characters"
            );

        }


        await connectDB();


        // Check Existing User

        const existingUser = await User.findOne({
            email
        });


        if (existingUser) {

            if (existingUser.role === "super_admin") {

                console.log("Super Admin already exists");

                return;

            }

            throw new Error(
                "Email is already registered with another role"
            );

        }


        // Hash Password

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );


        // Create Super Admin

        const admin = await User.create({

            name,

            email,

            password: hashedPassword,

            role: "super_admin",

            organizationId: null,

            departmentId: null,

            status: "active"

        });


        console.log("Super Admin created successfully");

        console.log("Admin ID:", admin._id);

        console.log("Admin Email:", admin.email);

        console.log("Role:", admin.role);


    } catch (error) {

        console.error(error.message);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

};


createSuperAdmin();