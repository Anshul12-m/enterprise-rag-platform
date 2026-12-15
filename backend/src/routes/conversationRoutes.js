const express = require("express");
const { createConversation, getConversationById, getConversations, renameConversation, deleteConversation } = require("../controllers/conversationController");
const conversationRouter = express.Router();
const protect = require("../middleware/authMiddleware");
const requireOrganization = require("../middleware/organizationMiddleware");


conversationRouter.use(protect,requireOrganization)

conversationRouter.post("/createConversations",createConversation);
conversationRouter.get("/getConversation",getConversations);
conversationRouter.get("/getConversation/:id",getConversationById);
conversationRouter.patch("/renameConversation/:id",renameConversation);
conversationRouter.delete("/deleteConversation/:id",deleteConversation);

module.exports = conversationRouter;



