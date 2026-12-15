const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
    {
        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },

        knowledgeBaseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "KnowledgeBase",
            required: true
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        originalName: {
            type: String,
            required: true
        },

        storagePath: {
            type: String,
            required: true
        },

        fileType: {
            type: String,
            required: true
        },

        fileSize: {
            type: Number,
            required: true
        },

        processingStatus: {
            type: String,
            enum: [
                "Uploaded",
                "Queued",
                "Extracting Text",
                "Chunking",
                "Generating Embeddings",
                "Indexing",
                "Completed",
                "Failed"
            ],
            default: "Uploaded"
        },

        version: {
            type: Number,
            default: 1
        },

        extractedText: {
            type: String,
            default: "",
            select: false
        },

        extractedPages: [
            {
                pageNumber: Number,
                content: String
            }
        ],

        extractionCompleted: {
            type: Boolean,
            default: false
        },

        errorMessage: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Document",
    documentSchema
);