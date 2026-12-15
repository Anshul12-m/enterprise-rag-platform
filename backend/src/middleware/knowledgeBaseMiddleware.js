const mongoose = require("mongoose");

const KnowledgeBase = require(
    "../models/KnowledgeBase"
);

const checkKnowledgeBase = async (req, res, next) => {

    try {

        const { knowledgeBaseId } = req.params;

        if (!mongoose.isValidObjectId(knowledgeBaseId)) {

            return res.status(400).json({
                message: "Invalid knowledge base ID"
            });

        }

        const filter = {

            _id: knowledgeBaseId,

            organizationId: req.user.organizationId

        };

        if (req.user.role !== "organization_admin") {

            filter.$or = [

                { accessControl: "organization" },

                { allowedUsers: req.user._id },

                { createdBy: req.user._id }

            ];

        }

        const knowledgeBase =
            await KnowledgeBase.findOne(filter);

        if (!knowledgeBase) {

            return res.status(404).json({
                message: "Knowledge base not found or access denied"
            });

        }

        req.knowledgeBase = knowledgeBase;

        next();

    } catch (error) {

        res.status(500).json({
            message: "Knowledge base verification failed"
        });

    }

};

module.exports = checkKnowledgeBase;