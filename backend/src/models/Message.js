const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({

    conversationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Conversation",
        required: true
    },

    role: {
        type: String,
        enum: ["user", "assistant"],
        required: true
    },

    content: {
        type: String,
        required: true
    },

    sources: [{
        sourceNumber: Number,

        documentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Document"
        },

        knowledgeBaseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "KnowledgeBase"
        },

        documentName: String,

        pageNumber: {
            type: Number,
            default: null
        },

        chunkIndex: Number,

        score: Number
    }],

    tokenUsage: {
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
    },

    responseTime: {
        type: Number,
        default: 0
    }

}, {
    timestamps: true
});

messageSchema.index({
    conversationId: 1,
    createdAt: 1
});

module.exports = mongoose.model(
    "Message",
    messageSchema
);