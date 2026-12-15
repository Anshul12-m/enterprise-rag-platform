const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema({

    organizationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        default: null
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    action: {
        type: String,
        required: true
    },

    resource: {
        type: String,
        required: true
    },

    resourceId: {
        type: String,
        default: null
    },

    status: {
        type: String,
        enum: ["success", "failed"],
        default: "success"
    },

    ipAddress: {
        type: String,
        default: ""
    },

    method: {
        type: String,
        default: ""
    },

    metadata: {
        type: Object,
        default: () => ({})
    },

    timestamp: {
        type: Date,
        default: Date.now
    }

}, {
    collection: "audit_logs"
});


auditLogSchema.index({
    organizationId: 1,
    timestamp: -1
});

auditLogSchema.index({
    userId: 1,
    timestamp: -1
});

auditLogSchema.index({
    action: 1,
    timestamp: -1
});

auditLogSchema.index({
    timestamp: -1
});


module.exports = mongoose.model(
    "AuditLog",
    auditLogSchema
);