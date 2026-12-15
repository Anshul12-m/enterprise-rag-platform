const express = require("express");

const protect = require(
    "../middleware/authMiddleware"
);

const analyticsAccess = require(
    "../middleware/analyticsMiddleware"
);

const {
    getAuditLogs
} = require("../controllers/auditLogController");


const auditLogRouter = express.Router();


auditLogRouter.get(

    "/audit-logs",

    protect,

    analyticsAccess,

    getAuditLogs

);


module.exports = auditLogRouter;