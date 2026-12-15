const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema({

    messageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Message",
        required: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    rating: {
        type: String,
        enum: ["like", "dislike"],
        required: true
    },

    comments: {
        type: String,
        default: "",
        maxlength: 1000
    }

}, {
    timestamps: true
});

feedbackSchema.index(
    { messageId: 1, userId: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "Feedback",
    feedbackSchema
);