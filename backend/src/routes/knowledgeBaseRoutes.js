const express = require("express");
const protect = require("../middleware/authMiddleware");
const requireOrganization = require("../middleware/organizationMiddleware");
const { createKnowledgeBase, getKnowledgeBases } = require("../controllers/knowledgeBaseController");
const authorize = require("../middleware/roleMiddleware");
const auditMiddleware = require(
    "../middleware/auditMiddleware"
);
const {
    checkKnowledgeBaseLimit
} = require("../middleware/usageLimitMiddleware");
const knowledgeBaseRouter = express.Router();

knowledgeBaseRouter.post("/api/knowledge-bases",protect,requireOrganization,authorize("organization_admin","knowledge_manager"),auditMiddleware(
    "KNOWLEDGE_BASE_CREATED",
    "KnowledgeBase"
),
checkKnowledgeBaseLimit,
createKnowledgeBase);
knowledgeBaseRouter.get("/api/knowledge-bases",protect,requireOrganization,checkKnowledgeBaseLimit,
getKnowledgeBases);

module.exports = knowledgeBaseRouter;