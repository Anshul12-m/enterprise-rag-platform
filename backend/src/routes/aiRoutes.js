const express = require("express");
const protect = require("../middleware/authMiddleware");
const requireOrganization = require("../middleware/organizationMiddleware");
const { chat, getSources } = require("../controllers/aiController");
const { addFeedback } = require("../controllers/feedbackController");
const auditMiddleware = require("../middleware/auditMiddleware");
const { checkAIQueryLimit } = require("../middleware/usageLimitMiddleware");
const aiRouter = express.Router();

aiRouter.post(
  "/ai/chat",
  protect,
  requireOrganization,
  auditMiddleware("AI_QUERY", "Conversation"),
  checkAIQueryLimit,
  chat,
);
aiRouter.post(
  "/ai/feedback",
  protect,
  requireOrganization,
  auditMiddleware("AI_QUERY", "Conversation"),
  checkAIQueryLimit,
  addFeedback,
);
aiRouter.get(
  "/ai/sources/:messageId",
  protect,
  requireOrganization,
  auditMiddleware("AI_QUERY", "Conversation"),
  checkAIQueryLimit,
  getSources,
);

module.exports = aiRouter;
