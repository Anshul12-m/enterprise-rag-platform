const express = require("express");


const protect = require("../middleware/authMiddleware");
const { createOrganization, getOrganization } = require("../controllers/organizationController");


const organizationRouter = express.Router();

organizationRouter.post("/api/organizations", protect, createOrganization);

organizationRouter.get("/api/organizations", protect, getOrganization);

module.exports = organizationRouter;