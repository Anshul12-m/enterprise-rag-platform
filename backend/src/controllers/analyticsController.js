const mongoose = require("mongoose");

const User = require("../models/User");

const Organization = require("../models/Organization");

const KnowledgeBase = require("../models/KnowledgeBase");

const Document = require("../models/Document");

const Conversation = require("../models/Conversation");

const Message = require("../models/Message");


// Get Organization Filter

const getOrganizationFilter = (user) => {

    if (user.role === "super_admin") {

        return {};

    }

    return {

        organizationId: new mongoose.Types.ObjectId(
            user.organizationId
        )

    };

};


// Get Assistant Messages Pipeline

const getMessagePipeline = (user) => {

    const filter = getOrganizationFilter(user);

    return [

        {
            $match: {
                role: "assistant"
            }
        },

        {
            $lookup: {

                from: Conversation.collection.name,

                localField: "conversationId",

                foreignField: "_id",

                as: "conversation"

            }
        },

        {
            $unwind: "$conversation"
        },

        ...(
            filter.organizationId

                ? [

                    {
                        $match: {

                            "conversation.organizationId":
                                filter.organizationId

                        }
                    }

                ]

                : []
        )

    ];

};


// Analytics Overview

const getOverview = async (req, res) => {

    try {

        const filter = getOrganizationFilter(req.user);

        const [

            totalUsers,

            totalOrganizations,

            totalKnowledgeBases,

            totalDocuments,

            completedDocuments,

            failedDocuments,

            totalConversations,

            messageStats

        ] = await Promise.all([

            User.countDocuments(filter),

            Organization.countDocuments(

                req.user.role === "super_admin"

                    ? {}

                    : { _id: req.user.organizationId }

            ),

            KnowledgeBase.countDocuments(filter),

            Document.countDocuments(filter),

            Document.countDocuments({

                ...filter,

                processingStatus: "Completed"

            }),

            Document.countDocuments({

                ...filter,

                processingStatus: "Failed"

            }),

            Conversation.countDocuments(filter),

            Message.aggregate([

                ...getMessagePipeline(req.user),

                {
                    $group: {

                        _id: null,

                        totalQueries: {
                            $sum: 1
                        },

                        averageResponseTime: {
                            $avg: "$responseTime"
                        }

                    }
                }

            ])

        ]);


        const stats = messageStats[0] || {};


        return res.status(200).json({

            totalUsers,

            totalOrganizations,

            totalKnowledgeBases,

            totalDocuments,

            completedDocuments,

            failedDocuments,

            pendingDocuments:

                totalDocuments -
                completedDocuments -
                failedDocuments,

            totalConversations,

            totalQueries: stats.totalQueries || 0,

            averageResponseTime: Math.round(
                stats.averageResponseTime || 0
            )

        });

    } catch (error) {

        console.error("Analytics Overview Error:", error.message);

        return res.status(500).json({

            message: "Failed to fetch analytics"

        });

    }

};


// Daily and Monthly Usage

const getUsage = async (req, res) => {

    try {

        const period = req.query.period || "daily";


        if (!["daily", "monthly"].includes(period)) {

            return res.status(400).json({

                message: "Invalid analytics period"

            });

        }


        const startDate = new Date();

        startDate.setUTCHours(0, 0, 0, 0);


        if (period === "monthly") {

            startDate.setUTCDate(1);

            startDate.setUTCMonth(
                startDate.getUTCMonth() - 11
            );

        } else {

            startDate.setUTCDate(
                startDate.getUTCDate() - 29
            );

        }


        const format = period === "monthly"

            ? "%Y-%m"

            : "%Y-%m-%d";


        const usage = await Message.aggregate([

            {
                $match: {

                    createdAt: {
                        $gte: startDate
                    }

                }
            },

            ...getMessagePipeline(req.user),

            {
                $group: {

                    _id: {

                        $dateToString: {

                            format,

                            date: "$createdAt",

                            timezone: "UTC"

                        }

                    },

                    queries: {
                        $sum: 1
                    },

                    totalTokens: {
                        $sum: "$tokenUsage.totalTokens"
                    },

                    averageResponseTime: {
                        $avg: "$responseTime"
                    }

                }
            },

            {
                $sort: {
                    _id: 1
                }
            },

            {
                $project: {

                    _id: 0,

                    date: "$_id",

                    queries: 1,

                    totalTokens: 1,

                    averageResponseTime: {
                        $round: ["$averageResponseTime", 0]
                    }

                }
            }

        ]);


        // Fill Missing Dates With Zero Usage

        const usageMap = new Map(

            usage.map(item => [item.date, item])

        );


        const completeUsage = [];

        const currentDate = new Date(startDate);

        const today = new Date();


        while (currentDate <= today) {

            const date = period === "monthly"

                ? currentDate.toISOString().slice(0, 7)

                : currentDate.toISOString().slice(0, 10);


            completeUsage.push(

                usageMap.get(date) || {

                    date,

                    queries: 0,

                    totalTokens: 0,

                    averageResponseTime: 0

                }

            );


            if (period === "monthly") {

                currentDate.setUTCMonth(
                    currentDate.getUTCMonth() + 1
                );

            } else {

                currentDate.setUTCDate(
                    currentDate.getUTCDate() + 1
                );

            }

        }


        return res.status(200).json({

            period,

            usage: completeUsage

        });

    } catch (error) {

        console.error("Usage Analytics Error:", error.message);

        return res.status(500).json({

            message: "Failed to fetch usage analytics"

        });

    }

};


// Token Consumption

const getTokenConsumption = async (req, res) => {

    try {

        const result = await Message.aggregate([

            ...getMessagePipeline(req.user),

            {
                $group: {

                    _id: null,

                    inputTokens: {
                        $sum: "$tokenUsage.inputTokens"
                    },

                    outputTokens: {
                        $sum: "$tokenUsage.outputTokens"
                    },

                    totalTokens: {
                        $sum: "$tokenUsage.totalTokens"
                    }

                }
            }

        ]);


        const tokens = result[0] || {

            inputTokens: 0,

            outputTokens: 0,

            totalTokens: 0

        };


        const inputPrice = Number(
            process.env.AI_INPUT_COST_PER_MILLION || 0
        );

        const outputPrice = Number(
            process.env.AI_OUTPUT_COST_PER_MILLION || 0
        );


        const estimatedCost =

            (tokens.inputTokens / 1000000) * inputPrice +

            (tokens.outputTokens / 1000000) * outputPrice;


        return res.status(200).json({

            inputTokens: tokens.inputTokens,

            outputTokens: tokens.outputTokens,

            totalTokens: tokens.totalTokens,

            estimatedCost: Number(
                estimatedCost.toFixed(6)
            ),

            currency: "USD",

            pricingConfigured:
                inputPrice > 0 || outputPrice > 0

        });

    } catch (error) {

        console.error("Token Analytics Error:", error.message);

        return res.status(500).json({

            message: "Failed to fetch token consumption"

        });

    }

};


// Document Processing Statistics

const getDocumentStats = async (req, res) => {

    try {

        const filter = getOrganizationFilter(req.user);


        const statistics = await Document.aggregate([

            {
                $match: filter
            },

            {
                $group: {

                    _id: "$processingStatus",

                    count: {
                        $sum: 1
                    }

                }
            },

            {
                $project: {

                    _id: 0,

                    status: "$_id",

                    count: 1

                }
            },

            {
                $sort: {
                    count: -1
                }
            }

        ]);


        return res.status(200).json({

            statistics

        });

    } catch (error) {

        console.error("Document Analytics Error:", error.message);

        return res.status(500).json({

            message: "Failed to fetch document statistics"

        });

    }

};


// Most Used Knowledge Bases

const getKnowledgeBaseUsage = async (req, res) => {

    try {

        const filter = getOrganizationFilter(req.user);


        const pipeline = [

            ...getMessagePipeline(req.user),

            {
                $unwind: "$conversation.knowledgeBaseIds"
            },

            {
                $group: {

                    _id: "$conversation.knowledgeBaseIds",

                    queries: {
                        $sum: 1
                    }

                }
            },

            {
                $lookup: {

                    from: KnowledgeBase.collection.name,

                    localField: "_id",

                    foreignField: "_id",

                    as: "knowledgeBase"

                }
            },

            {
                $unwind: "$knowledgeBase"
            }

        ];


        if (filter.organizationId) {

            pipeline.push({

                $match: {

                    "knowledgeBase.organizationId":
                        filter.organizationId

                }

            });

        }


        pipeline.push(

            {
                $sort: {
                    queries: -1
                }
            },

            {
                $limit: 10
            },

            {
                $project: {

                    _id: 0,

                    knowledgeBaseId: "$_id",

                    name: "$knowledgeBase.name",

                    queries: 1

                }
            }

        );


        const usage = await Message.aggregate(pipeline);


        return res.status(200).json({

            usage

        });

    } catch (error) {

        console.error("Knowledge Base Analytics Error:", error.message);

        return res.status(500).json({

            message: "Failed to fetch knowledge base usage"

        });

    }

};


module.exports = {

    getOverview,

    getUsage,

    getTokenConsumption,

    getDocumentStats,

    getKnowledgeBaseUsage

};