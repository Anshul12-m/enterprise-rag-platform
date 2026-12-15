const mongoose = require("mongoose");

const organizationSchema = new mongoose.Schema({

    organizationName: {
        type: String,
        required: true,
        trim: true
    },

    domain: {
        type: String,
        required: true,
        trim: true
    },

    subscriptionPlan: {
        type: String,
        enum: [
            "free",
            "basic",
            "pro",
            "enterprise"
        ],
        default: "free"
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },

    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active"
    },

    settings: {
        type: Object,
        default: () => ({})
    }

}, {
    timestamps: true
});


module.exports = mongoose.model(
    "Organization",
    organizationSchema
);