const express = require("express");
const protect = require("../middleware/authMiddleware");
const requireOrganization = require("../middleware/organizationMiddleware");
const authorize = require("../middleware/roleMiddleware");
const { addEmployee, getEmployees } = require("../controllers/userController");


const userRouter = express.Router();

userRouter.post(
    "/api/users",
    protect,
    requireOrganization,
    authorize("organization_admin"),
    addEmployee
);

userRouter.get(
    "/api/users",
    protect,
    requireOrganization,
    authorize("organization_admin"),
    getEmployees
);

module.exports = userRouter;