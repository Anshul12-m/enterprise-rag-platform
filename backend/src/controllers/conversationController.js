const mongoose = require("mongoose");

const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Feedback = require("../models/Feedback");
const KnowledgeBase = require("../models/KnowledgeBase");


// Create Conversation

const createConversation = async (req, res) => {

    try {

        const { title, knowledgeBaseIds } = req.body;

        if (
            !Array.isArray(knowledgeBaseIds) ||
            knowledgeBaseIds.length === 0 ||
            knowledgeBaseIds.length > 10
        ) {
            return res.status(400).json({
                message: "Select between 1 and 10 knowledge bases"
            });
        }

        const uniqueIds = [
            ...new Set(knowledgeBaseIds.map(String))
        ];

        const validIds = uniqueIds.every(
            id => mongoose.isValidObjectId(id)
        );

        if (!validIds) {
            return res.status(400).json({
                message: "Invalid knowledge base ID"
            });
        }

        const filter = {
            _id: { $in: uniqueIds },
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

        if (knowledgeBases.length !== uniqueIds.length) {

            return res.status(403).json({
                message: "Knowledge base access denied"
            });

        }

        const conversation = await Conversation.create({

            organizationId: req.user.organizationId,

            userId: req.user._id,

            title: title || "New Conversation",

            knowledgeBaseIds: uniqueIds

        });

        return res.status(201).json({

            message: "Conversation created successfully",

            conversation

        });

    } catch (error) {

        console.log(error.message);

        return res.status(500).json({
            message: "Failed to create conversation"
        });

    }

};


// Get All Conversations

const getConversations = async (req, res) => {

    try {

        const conversations = await Conversation.find({

            organizationId: req.user.organizationId,

            userId: req.user._id

        }).sort({ updatedAt: -1 });

        return res.status(200).json({
            conversations
        });

    } catch (error) {

        return res.status(500).json({
            message: "Failed to fetch conversations"
        });

    }

};


// Get Single Conversation With Messages

const getConversationById = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid conversation ID"
            });

        }

        const conversation = await Conversation.findOne({

            _id: id,

            organizationId: req.user.organizationId,

            userId: req.user._id

        });

        if (!conversation) {

            return res.status(404).json({
                message: "Conversation not found"
            });

        }

        const messages = await Message.find({

            conversationId: conversation._id

        }).sort({ createdAt: 1, _id: 1 });

        return res.status(200).json({

            conversation,

            messages

        });

    } catch (error) {

        return res.status(500).json({
            message: "Failed to fetch conversation"
        });

    }

};


// Rename Conversation

const renameConversation = async (req, res) => {

    try {

        const { id } = req.params;

        const { title } = req.body;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid conversation ID"
            });

        }

        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 150
        ) {

            return res.status(400).json({
                message: "Title must be between 1 and 150 characters"
            });

        }

        const conversation = await Conversation.findOneAndUpdate({

            _id: id,

            organizationId: req.user.organizationId,

            userId: req.user._id

        }, {

            title: title.trim()

        }, {

            new: true,
            runValidators: true

        });

        if (!conversation) {

            return res.status(404).json({
                message: "Conversation not found"
            });

        }

        return res.status(200).json({

            message: "Conversation renamed successfully",

            conversation

        });

    } catch (error) {

        return res.status(500).json({
            message: "Failed to rename conversation"
        });

    }

};


// Delete Conversation

const deleteConversation = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid conversation ID"
            });

        }

        const conversation = await Conversation.findOne({

            _id: id,

            organizationId: req.user.organizationId,

            userId: req.user._id

        });

        if (!conversation) {

            return res.status(404).json({
                message: "Conversation not found"
            });

        }

        const messages = await Message.find({
            conversationId: conversation._id
        }).select("_id");

        const messageIds = messages.map(
            message => message._id
        );

        await Feedback.deleteMany({
            messageId: { $in: messageIds }
        });

        await Message.deleteMany({
            conversationId: conversation._id
        });

        await Conversation.deleteOne({
            _id: conversation._id
        });

        return res.status(200).json({
            message: "Conversation deleted successfully"
        });

    } catch (error) {

        return res.status(500).json({
            message: "Failed to delete conversation"
        });

    }

};


module.exports = {

    createConversation,

    getConversations,

    getConversationById,

    renameConversation,

    deleteConversation

};