const mongoose = require("mongoose");


const usageSchema = new mongoose.Schema({

    organizationId: {

        type: mongoose.Schema.Types.ObjectId,

        ref: "Organization",

        required: true

    },

    periodType: {

        type: String,

        enum: ["daily", "monthly"],

        required: true

    },

    periodKey: {

        type: String,

        required: true

    },

    queries: {

        type: Number,

        default: 0

    },

    inputTokens: {

        type: Number,

        default: 0

    },

    outputTokens: {

        type: Number,

        default: 0

    },

    totalTokens: {

        type: Number,

        default: 0

    }

}, {

    timestamps: true,

    collection: "usage_records"

});


usageSchema.index({

    organizationId: 1,

    periodType: 1,

    periodKey: 1

}, {

    unique: true

});


module.exports = mongoose.model(
    "Usage",
    usageSchema
);