const express = require("express");

const protect = require(
    "../middleware/authMiddleware"
);

const requireOrganization = require(
    "../middleware/organizationMiddleware"
);

const auditMiddleware = require(
    "../middleware/auditMiddleware"
);

const {
    searchDocuments
} = require("../controllers/searchController");


const searchRouter = express.Router();


searchRouter.post(

    "/ai/search",

    protect,

    requireOrganization,

    auditMiddleware(
        "DOCUMENT_SEARCH",
        "DocumentChunk"
    ),

    searchDocuments

);


module.exports = searchRouter;