const mongoose = require("mongoose");

const User = require("../models/User");

const Organization = require("../models/Organization");

const KnowledgeBase = require("../models/KnowledgeBase");

const Document = require("../models/Document");

const Conversation = require("../models/Conversation");

const Message = require("../models/Message");


// Platform Overview

const getPlatformOverview = async (req, res) => {

    try {

        const [

            totalOrganizations,

            activeOrganizations,

            inactiveOrganizations,

            totalUsers,

            activeUsers,

            inactiveUsers,

            totalKnowledgeBases,

            totalDocuments,

            completedDocuments,

            failedDocuments,

            totalConversations,

            totalQueries

        ] = await Promise.all([

            Organization.countDocuments(),

            Organization.countDocuments({
                status: { $ne: "inactive" }
            }),

            Organization.countDocuments({
                status: "inactive"
            }),

            User.countDocuments(),

            User.countDocuments({
                status: "active"
            }),

            User.countDocuments({
                status: "inactive"
            }),

            KnowledgeBase.countDocuments(),

            Document.countDocuments(),

            Document.countDocuments({
                processingStatus: "Completed"
            }),

            Document.countDocuments({
                processingStatus: "Failed"
            }),

            Conversation.countDocuments(),

            Message.countDocuments({
                role: "assistant"
            })

        ]);


        return res.status(200).json({

            totalOrganizations,

            activeOrganizations,

            inactiveOrganizations,

            totalUsers,

            activeUsers,

            inactiveUsers,

            totalKnowledgeBases,

            totalDocuments,

            completedDocuments,

            failedDocuments,

            totalConversations,

            totalQueries

        });


    } catch (error) {

        console.error(error.message);

        return res.status(500).json({

            message: "Failed to fetch platform overview"

        });

    }

};



// Get All Organizations

const getAllOrganizations = async (req, res) => {

    try {

        const organizations = await Organization.find()

            .select(
                "organizationName domain subscriptionPlan status createdAt"
            )

            .sort({ createdAt: -1 });


        return res.status(200).json({

            total: organizations.length,

            organizations

        });


    } catch (error) {

        return res.status(500).json({

            message: "Failed to fetch organizations"

        });

    }

};



// Get Organization Details

const getOrganizationDetails = async (req, res) => {

    try {

        const { id } = req.params;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                message: "Invalid organization ID"

            });

        }


        const organization = await Organization.findById(id)

            .select(
                "organizationName domain subscriptionPlan status createdAt"
            );


        if (!organization) {

            return res.status(404).json({

                message: "Organization not found"

            });

        }


        const [

            totalUsers,

            totalKnowledgeBases,

            totalDocuments,

            totalConversations

        ] = await Promise.all([

            User.countDocuments({
                organizationId: id
            }),

            KnowledgeBase.countDocuments({
                organizationId: id
            }),

            Document.countDocuments({
                organizationId: id
            }),

            Conversation.countDocuments({
                organizationId: id
            })

        ]);


        return res.status(200).json({

            organization,

            statistics: {

                totalUsers,

                totalKnowledgeBases,

                totalDocuments,

                totalConversations

            }

        });


    } catch (error) {

        return res.status(500).json({

            message: "Failed to fetch organization details"

        });

    }

};



// Update Organization Status

const updateOrganizationStatus = async (req, res) => {

    try {

        const { id } = req.params;

        const { status } = req.body;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                message: "Invalid organization ID"

            });

        }


        if (!["active", "inactive"].includes(status)) {

            return res.status(400).json({

                message: "Invalid organization status"

            });

        }


        const organization = await Organization.findByIdAndUpdate(

            id,

            {
                status
            },

            {
                new: true,
                runValidators: true
            }

        ).select(
            "organizationName domain subscriptionPlan status"
        );


        if (!organization) {

            return res.status(404).json({

                message: "Organization not found"

            });

        }


        return res.status(200).json({

            message: "Organization status updated",

            organization

        });


    } catch (error) {

        return res.status(500).json({

            message: "Failed to update organization status"

        });

    }

};



// Update Subscription Plan

const updateSubscriptionPlan = async (req, res) => {

    try {

        const { id } = req.params;

        const { subscriptionPlan } = req.body;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                message: "Invalid organization ID"

            });

        }


        const allowedPlans = [

            "free",

            "basic",

            "pro",

            "enterprise"

        ];


        if (!allowedPlans.includes(subscriptionPlan)) {

            return res.status(400).json({

                message: "Invalid subscription plan"

            });

        }


        const organization = await Organization.findByIdAndUpdate(

            id,

            {
                subscriptionPlan
            },

            {
                new: true,
                runValidators: true
            }

        ).select(
            "organizationName domain subscriptionPlan status"
        );


        if (!organization) {

            return res.status(404).json({

                message: "Organization not found"

            });

        }


        return res.status(200).json({

            message: "Subscription plan updated",

            organization

        });


    } catch (error) {

        return res.status(500).json({

            message: "Failed to update subscription plan"

        });

    }

};



// Get All Users

const getAllUsers = async (req, res) => {

    try {

        const users = await User.find()

            .select(
                "name email role status organizationId departmentId createdAt"
            )

            .populate(
                "organizationId",
                "organizationName domain"
            )

            .sort({ createdAt: -1 });


        return res.status(200).json({

            total: users.length,

            users

        });


    } catch (error) {

        return res.status(500).json({

            message: "Failed to fetch users"

        });

    }

};



// Get User Details

const getUserDetails = async (req, res) => {

    try {

        const { id } = req.params;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                message: "Invalid user ID"

            });

        }


        const user = await User.findById(id)

            .select(
                "name email role status organizationId departmentId createdAt"
            )

            .populate(
                "organizationId",
                "organizationName domain"
            );


        if (!user) {

            return res.status(404).json({

                message: "User not found"

            });

        }


        const totalConversations = await Conversation.countDocuments({

            userId: id

        });


        return res.status(200).json({

            user,

            statistics: {

                totalConversations

            }

        });


    } catch (error) {

        return res.status(500).json({

            message: "Failed to fetch user details"

        });

    }

};



// Update User Status

const updateUserStatus = async (req, res) => {

    try {

        const { id } = req.params;

        const { status } = req.body;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                message: "Invalid user ID"

            });

        }


        if (!["active", "inactive"].includes(status)) {

            return res.status(400).json({

                message: "Invalid user status"

            });

        }


        // Prevent Super Admin From Deactivating Admin Accounts

        const user = await User.findOneAndUpdate(

            {
                _id: id,

                role: {
                    $ne: "super_admin"
                }
            },

            {
                status
            },

            {
                new: true,
                runValidators: true
            }

        ).select(
            "name email role status organizationId"
        );


        if (!user) {

            return res.status(404).json({

                message: "Manageable user not found"

            });

        }


        return res.status(200).json({

            message: "User status updated successfully",

            user

        });


    } catch (error) {

        return res.status(500).json({

            message: "Failed to update user status"

        });

    }

};



module.exports = {

    getPlatformOverview,

    getAllOrganizations,

    getOrganizationDetails,

    updateOrganizationStatus,

    updateSubscriptionPlan,

    getAllUsers,

    getUserDetails,

    updateUserStatus

};