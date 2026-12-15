const mongoose = require("mongoose");

const documentChunkSchema = new mongoose.Schema({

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

    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document",
        required: true
    },

    chunkIndex: {
        type: Number,
        required: true
    },

    content: {
        type: String,
        required: true
    },

    embedding: {
        type: [Number],
        default: []
    },

    pageNumber: {
        type: Number,
        default: null
    },

    metadata: {
        type: Object,
        default: () => ({})
    }

}, {
    timestamps: true,
    collection: "document_chunks"
});

documentChunkSchema.index(
    { documentId: 1, chunkIndex: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "DocumentChunk",
    documentChunkSchema
);