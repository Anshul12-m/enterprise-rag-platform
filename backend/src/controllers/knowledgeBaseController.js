const KnowledgeBase = require("../models/KnowledgeBase");

// Create Knowledge Base
const createKnowledgeBase = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                message: "Knowledge base name is required"
            });
        }

        const knowledgeBase = await KnowledgeBase.create({
            name,
            description,
            organizationId: req.user.organizationId,
            createdBy: req.user._id
        });
        req.auditResourceId = knowledgeBase._id.toString();

        res.status(201).json({
            message: "Knowledge base created successfully",
            knowledgeBase
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to create knowledge base"
        });
    }
};

// Get Authorized Knowledge Bases
const getKnowledgeBases = async (req, res) => {
    try {
        const filter = {
            organizationId: req.user.organizationId
        };

        if (req.user.role !== "organization_admin") {
            filter.$or = [
                { accessControl: "organization" },
                { allowedUsers: req.user._id },
                { createdBy: req.user._id }
            ];
        }

        const knowledgeBases = await KnowledgeBase.find(filter);

        res.status(200).json(knowledgeBases);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch knowledge bases"
        });
    }
};

module.exports = {
    createKnowledgeBase,
    getKnowledgeBases
};