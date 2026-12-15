const express = require("express");
const protect = require("../middleware/authMiddleware");
const requireOrganization = require("../middleware/organizationMiddleware");
const authorize = require("../middleware/roleMiddleware");
const checkKnowledgeBase = require("../middleware/knowledgeBaseMiddleware");
const auditMiddleware = require("../middleware/auditMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  uploadDocuments,
  getDocuments,
  getDocumentById,
  previewDocument,
  reprocessDocument,
} = require("../controllers/documentController");
const { checkDocumentLimit } = require("../middleware/usageLimitMiddleware");

const documentRouter = express.Router();

// Upload Single or Multiple Documents

documentRouter.post(
  "/api/documents/:knowledgeBaseId/upload",
  protect,
  requireOrganization,
  authorize("organization_admin", "knowledge_manager"),

  checkKnowledgeBase,

  upload.array("files", 5),
  auditMiddleware("DOCUMENT_UPLOAD_REQUEST", "Document"),
  checkDocumentLimit,

  uploadDocuments,
);

// Get All Documents

documentRouter.get(
  "/api/documents/:knowledgeBaseId",

  protect,

  requireOrganization,

  checkKnowledgeBase,

  getDocuments,
);

// Get Single Document

documentRouter.get(
  "/api/documents/:knowledgeBaseId/:id",

  protect,

  requireOrganization,

  checkKnowledgeBase,

  getDocumentById,
);

// Get Temporary Document URL

documentRouter.get(
  "/api/documents/:knowledgeBaseId/:id/preview",

  protect,

  requireOrganization,

  checkKnowledgeBase,

  previewDocument,
);
documentRouter.post(
  "/api/documents/:knowledgeBaseId/:id/reprocess",

  protect,

  requireOrganization,

  authorize("organization_admin", "knowledge_manager"),

  checkKnowledgeBase,

  reprocessDocument,
);

module.exports = documentRouter;
