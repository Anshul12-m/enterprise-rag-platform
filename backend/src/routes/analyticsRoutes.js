const express = require("express");

const protect = require(
    "../middleware/authMiddleware"
);

const analyticsAccess = require(
    "../middleware/analyticsMiddleware"
);

const {

    getOverview,

    getUsage,

    getTokenConsumption,

    getDocumentStats,

    getKnowledgeBaseUsage

} = require("../controllers/analyticsController");


const analyticsRouter = express.Router();


analyticsRouter.get(

    "/analytics/overview",

    protect,

    analyticsAccess,

    getOverview

);


analyticsRouter.get(

    "/analytics/usage",

    protect,

    analyticsAccess,

    getUsage

);


analyticsRouter.get(

    "/analytics/token-consumption",

    protect,

    analyticsAccess,

    getTokenConsumption

);


analyticsRouter.get(

    "/analytics/documents",

    protect,

    analyticsAccess,

    getDocumentStats

);


analyticsRouter.get(

    "/analytics/knowledge-bases",

    protect,

    analyticsAccess,

    getKnowledgeBaseUsage

);


module.exports = analyticsRouter;