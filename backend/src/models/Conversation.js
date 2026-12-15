const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema({

    organizationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        required: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    title: {
        type: String,
        default: "New Conversation",
        trim: true,
        maxlength: 150
    },

    knowledgeBaseIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "KnowledgeBase"
    }]

}, {
    timestamps: true
});

conversationSchema.index({
    organizationId: 1,
    userId: 1,
    updatedAt: -1
});

module.exports = mongoose.model(
    "Conversation",
    conversationSchema
);