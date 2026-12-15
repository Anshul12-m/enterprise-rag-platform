const express = require("express");

const protect = require(
    "../middleware/authMiddleware"
);

const superAdminOnly = require(
    "../middleware/superAdminMiddleware"
);
const auditMiddleware = require(
    "../middleware/auditMiddleware"
);

const {

    getPlatformOverview,

    getAllOrganizations,

    getOrganizationDetails,

    updateOrganizationStatus,

    updateSubscriptionPlan,

    getAllUsers,

    getUserDetails,

    updateUserStatus

} = require("../controllers/adminController");


const adminRouter = express.Router();


adminRouter.use(

    protect,

    superAdminOnly

);


// Platform Overview

adminRouter.get(

    "/overview",

    getPlatformOverview

);


// Organizations

adminRouter.get(

    "/organizations",

    getAllOrganizations

);


adminRouter.get(

    "/organizations/:id",

    getOrganizationDetails

);


adminRouter.patch(

    "/organizations/:id/status",

    auditMiddleware(
        "ORGANIZATION_STATUS_UPDATED",
        "Organization"
    ),

    updateOrganizationStatus

);


adminRouter.patch(

    "/organizations/:id/subscription",

    auditMiddleware(
        "SUBSCRIPTION_UPDATED",
        "Organization"
    ),


    updateSubscriptionPlan

);


// Users

adminRouter.get(

    "/users",

    getAllUsers

);


adminRouter.get(

    "/users/:id",

    getUserDetails

);


adminRouter.patch(

    "/users/:id/status",
     auditMiddleware(
        "USER_STATUS_UPDATED",
        "User"
    ),

    updateUserStatus

);


module.exports = adminRouter;