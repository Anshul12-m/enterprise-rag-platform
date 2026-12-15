const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

const KnowledgeBase = require("../models/KnowledgeBase");
const { recordTokenUsage } = require("../services/usageService");
const hybridSearch = require("../rag/retrieval/hybridSearch");
const generateAnswer = require("../rag/generation/ragService");
const rewriteQuestion = require("../rag/generation/queryRewriteService");

const chat = async (req, res) => {
  try {
    const { conversationId, question } = req.body;
    const startTime = Date.now();
    const fallback =
      "I could not find relevant information in the uploaded documents.";

    // Step 1: Validate question

    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 2000
    ) {
      return res.status(400).json({
        message: "Question must be between 1 and  2000 characters",
      });
    }

    // step 2: Validate Conversation ID
    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        message: "Invalid conversation ID",
      });
    }

    // Step 3: Check conversation Ownership

    const conversation = await Conversation.findOne({
      _id: conversationId,
      organizationId: req.user.organizationId,
      userId: req.user._id,
    });
    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }
    // Step 4: Check Knowledge Base Permissions
    const filter = {
      _id: {
        $in: conversation.knowledgeBaseIds,
      },
      organizationId: req.user.organizationId,
    };
    if (req.user.role !== "organization_admin") {
      filter.$or = [
        { accessControl: "organization" },
        { allowedUsers: req.user._id },
        { createdBy: req.user._id },
      ];
    }
    const knowledgeBases = await KnowledgeBase.find(filter);
    if (
      knowledgeBases.length === 0 ||
      knowledgeBases.length !== conversation.knowledgeBaseIds.length
    ) {
      return res.status(403).json({
        message: "Knowledge base access denied",
      });
    }

    const allowedIds = knowledgeBases.map((kb) => kb._id);

    // Step 5: Fetch Previous 6 Messages

    const previousMessages = await Message.find({
      conversationId: conversation._id,
    })
      .sort({ createdAt: -1, _id: -1 })
      .limit(6)
      .select("role content");
    const history = previousMessages.reverse();

    // 6. Rewrite Follow-up Question

    const rewrittenQuestion = await rewriteQuestion(question.trim(), history);

    console.log("Original Question:", question);
    console.log("Rewritten Question:", rewrittenQuestion);
    console.log("Rewritten Question Type:", typeof rewrittenQuestion);

    // Ensure valid search question

    const searchQuestion =
      typeof rewrittenQuestion === "string" && rewrittenQuestion.trim()
        ? rewrittenQuestion.trim()
        : question.trim();

    console.log("Search Question:", searchQuestion);
    console.log("Search Question Type:", typeof searchQuestion);

    // 7. Vector Search

    const chunks = await hybridSearch(
      searchQuestion,

      req.user.organizationId,

      allowedIds,

      Number(process.env.RAG_TOP_K || 5),
    );

    console.log("Retrieved Chunks:", chunks.length);

    // Step 8: Prepare  Document Context
    const context = chunks
      .map((chunk, index) => {
        return `
      [Source ${index + 1}]
      Document: ${chunk.metadata.originalName}
      Page: ${chunk.pageNumber ?? "Not available"}
      Content: ${chunk.content}`;
      })
      .join("\n\n");

    // Step 9: Generate AI Answer

   const result = await generateAnswer(

    searchQuestion,

    context,

    req.aiConfig

);
await recordTokenUsage(

    req.user.organizationId,

    result.tokenUsage,

    req.usagePeriodKeys

);

const answer = result.answer;

    //Step 10: Prepare Sources

    let sources = chunks
      .map((chunk, index) => ({
        sourceNumber: index + 1,
        documentId: chunk.documentId,
        knowledgeBaseId: chunk.knowledgeBaseId,
        documentName: chunk.metadata.originalName,
        pageNumber: chunk.pageNumber,
        chunkIndex: chunk.chunkIndex,
        score: chunk.score,
      }))
      .filter((source) => {
        return answer.includes(`[Source ${source.sourceNumber}]`);
      });
    if (answer.trim() === fallback) {
      sources = [];
    }

    // Step 11 : Calculate Response Time
    const responseTime = Date.now() - startTime;

    //Step 12: Save User Question

    const userMessage = await Message.create({
      conversationId: conversation._id,
      role: "user",
      content: question.trim(),
    });

    // Step 13: Save AI Answer
    const assistantMessage = await Message.create({
      conversationId: conversation._id,
      role: "assistant",
      content: answer,
      sources,
      tokenUsage: result.tokenUsage,
      responseTime,
    });

    // Step 14: Generate Automatic Conversation Title

    if (conversation.title === "New Conversation" && history.length === 0) {
      conversation.title = question.trim().slice(0, 60);
    }

    //Step 15: Update Conversation

    conversation.updatedAt = new Date();
    await conversation.save();
    req.auditResourceId = conversation._id.toString();
    // Step 16: Return Response
    return res.status(200).json({
      conversationId: conversation._id,
      userMessageId: userMessage._id,
      messageId: assistantMessage._id,
      question: question.trim(),
      answer,
      sources,
      tokenUsage: result.tokenUsage,
      responseTime,
    });
  } catch (error) {
    console.error("AI Chat Error:", error.stack);
    return res.status(500).json({
      message: "Failed to generate AI response",
    });
  }
};

const getSources = async (req, res) => {
  try {
    const { messageId } = req.params;

    if (!mongoose.isValidObjectId(messageId)) {
      return res.status(400).json({
        message: "Invalid message ID",
      });
    }

    const message = await Message.findOne({
      _id: messageId,

      role: "assistant",
    });

    if (!message) {
      return res.status(404).json({
        message: "Message not found",
      });
    }

    const conversation = await Conversation.findOne({
      _id: message.conversationId,

      organizationId: req.user.organizationId,

      userId: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Message not found",
      });
    }

    const filter = {
      _id: {
        $in: conversation.knowledgeBaseIds,
      },

      organizationId: req.user.organizationId,
    };

    if (req.user.role !== "organization_admin") {
      filter.$or = [
        { accessControl: "organization" },

        { allowedUsers: req.user._id },

        { createdBy: req.user._id },
      ];
    }

    const knowledgeBases = await KnowledgeBase.find(filter);

    const allowedIds = knowledgeBases.map((kb) => kb._id.toString());

    const sources = message.sources.filter((source) => {
      return allowedIds.includes(source.knowledgeBaseId.toString());
    });

    return res.status(200).json({
      messageId: message._id,

      sources,
    });
  } catch (error) {
    console.error("Sources Error:", error.stack);

    return res.status(500).json({
      message: "Failed to fetch sources",
    });
  }
};

module.exports = { chat, getSources };
