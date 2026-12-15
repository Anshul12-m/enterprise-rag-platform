const express = require("express");

const protect = require("../middleware/authMiddleware");

const superAdminOnly = require(
    "../middleware/superAdminMiddleware"
);

const analyticsAccess = require(
    "../middleware/analyticsMiddleware"
);

const auditMiddleware = require(
    "../middleware/auditMiddleware"
);

const requireOrganization = require(
    "../middleware/organizationMiddleware"
);

const authorize = require(
    "../middleware/roleMiddleware"
);
const {

    getOrganizationConfig,

    updateAIConfig,

    updateUsageLimits,

    resetUsageLimits,

    getOrganizationUsage

} = require("../controllers/aiConfigController");


const aiConfigRouter = express.Router();


// Super Admin Configuration

aiConfigRouter.get(

    "/admin/organizations/:id/config",

    protect,

    superAdminOnly,

    getOrganizationConfig

);


aiConfigRouter.patch(

    "/admin/organizations/:id/ai-config",

    protect,

    superAdminOnly,

    auditMiddleware(
        "AI_CONFIG_UPDATED",
        "Organization"
    ),

    updateAIConfig

);


aiConfigRouter.patch(

    "/admin/organizations/:id/limits",

    protect,

    superAdminOnly,

    auditMiddleware(
        "USAGE_LIMITS_UPDATED",
        "Organization"
    ),

    updateUsageLimits

);


aiConfigRouter.delete(

    "/admin/organizations/:id/limits",

    protect,

    superAdminOnly,

    auditMiddleware(
        "USAGE_LIMITS_RESET",
        "Organization"
    ),

    resetUsageLimits

);


aiConfigRouter.get(

    "/admin/organizations/:id/usage",

    protect,

    superAdminOnly,

    getOrganizationUsage

);


// Organization Admin Usage

aiConfigRouter.get(

    "/usage",

    protect,

    authorize("organization_admin"),

    analyticsAccess,

    getOrganizationUsage

);


module.exports = aiConfigRouter;