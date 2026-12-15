const Document = require("../models/Document");

const KnowledgeBase = require("../models/KnowledgeBase");

const getAIConfig = require("../services/aiConfigService");

const {

    getPeriodKeys,

    getCurrentUsage,

    reserveDailyQuery

} = require("../services/usageService");


// AI Query Limit

const checkAIQueryLimit = async (req, res, next) => {

    try {

        const config = getAIConfig(req.organization);

        const organizationId = req.user.organizationId;

        const keys = getPeriodKeys();


        const usage = await getCurrentUsage(

            organizationId,

            keys

        );


        // Monthly Token Limit

        if (

            usage.monthly.totalTokens >=

            config.limits.monthlyTokens

        ) {

            return res.status(429).json({

                message: "Monthly token limit exceeded",

                limit: config.limits.monthlyTokens,

                used: usage.monthly.totalTokens

            });

        }


        // Reserve Daily Query

        const allowed = await reserveDailyQuery(

            organizationId,

            config.limits.dailyQueries,

            keys

        );


        if (!allowed) {

            return res.status(429).json({

                message: "Daily AI query limit exceeded",

                limit: config.limits.dailyQueries

            });

        }


        req.aiConfig = config.ai;

        req.usagePeriodKeys = keys;

        next();


    } catch (error) {

        console.error(
            "AI Limit Error:",
            error.message
        );

        return res.status(500).json({

            message: "Failed to validate AI usage limits"

        });

    }

};


// Document Upload Limit

const checkDocumentLimit = async (req, res, next) => {

    try {

        const config = getAIConfig(req.organization);

        const totalDocuments = await Document.countDocuments({

            organizationId: req.user.organizationId

        });


        const incomingFiles = req.files?.length || 0;


        if (

            totalDocuments + incomingFiles >

            config.limits.maxDocuments

        ) {

            return res.status(429).json({

                message: "Document upload limit exceeded",

                limit: config.limits.maxDocuments,

                used: totalDocuments,

                requested: incomingFiles

            });

        }


        next();


    } catch (error) {

        return res.status(500).json({

            message: "Failed to validate document limit"

        });

    }

};


// Knowledge Base Limit

const checkKnowledgeBaseLimit = async (
    req,
    res,
    next
) => {

    try {

        const config = getAIConfig(req.organization);


        const totalKnowledgeBases =

            await KnowledgeBase.countDocuments({

                organizationId: req.user.organizationId

            });


        if (

            totalKnowledgeBases >=

            config.limits.maxKnowledgeBases

        ) {

            return res.status(429).json({

                message: "Knowledge base limit exceeded",

                limit: config.limits.maxKnowledgeBases,

                used: totalKnowledgeBases

            });

        }


        next();


    } catch (error) {

        return res.status(500).json({

            message: "Failed to validate knowledge base limit"

        });

    }

};


module.exports = {

    checkAIQueryLimit,

    checkDocumentLimit,

    checkKnowledgeBaseLimit

};