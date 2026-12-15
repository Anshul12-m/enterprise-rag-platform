const mongoose = require("mongoose");

const Feedback = require("../models/Feedback");

const Message = require("../models/Message");

const Conversation = require("../models/Conversation");


const addFeedback = async (req, res) => {

    try {

        const { messageId, rating, comments } = req.body;


        // Validate Message ID

        if (!mongoose.isValidObjectId(messageId)) {

            return res.status(400).json({
                message: "Invalid message ID"
            });

        }


        // Validate Rating

        if (!["like", "dislike"].includes(rating)) {

            return res.status(400).json({
                message: "Rating must be like or dislike"
            });

        }

        if (
            comments !== undefined &&
            (
                typeof comments !== "string" ||
                comments.length > 1000
            )
        ) {

            return res.status(400).json({
                message: "Invalid comments"
            });

        }


        // Find Assistant Message

        const message = await Message.findOne({

            _id: messageId,

            role: "assistant"

        });

        if (!message) {

            return res.status(404).json({
                message: "Assistant message not found"
            });

        }


        // Verify Conversation Ownership

        const conversation = await Conversation.findOne({

            _id: message.conversationId,

            organizationId: req.user.organizationId,

            userId: req.user._id

        });

        if (!conversation) {

            return res.status(404).json({
                message: "Message not found"
            });

        }


        // Create or Update Feedback

        const feedback = await Feedback.findOneAndUpdate({

            messageId,

            userId: req.user._id

        }, {

            rating,

            comments: comments || ""

        }, {

            new: true,

            upsert: true,

            runValidators: true

        });


        return res.status(200).json({

            message: "Feedback saved successfully",

            feedback

        });

    } catch (error) {

        console.error("Feedback Error:", error.stack);

        return res.status(500).json({
            message: "Failed to save feedback"
        });

    }

};


module.exports = { addFeedback };