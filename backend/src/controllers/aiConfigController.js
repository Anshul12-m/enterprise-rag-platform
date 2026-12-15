const mongoose = require("mongoose");

const Organization = require("../models/Organization");

const Document = require("../models/Document");

const KnowledgeBase = require("../models/KnowledgeBase");

const getAIConfig = require("../services/aiConfigService");

const {
    getCurrentUsage
} = require("../services/usageService");


// Get Organization Configuration

const getOrganizationConfig = async (req, res) => {

    try {

        const { id } = req.params;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                message: "Invalid organization ID"

            });

        }


        const organization = await Organization.findById(id);


        if (!organization) {

            return res.status(404).json({

                message: "Organization not found"

            });

        }


        return res.status(200).json({

            organizationId: organization._id,

            organizationName: organization.organizationName,

            ...getAIConfig(organization)

        });


    } catch (error) {

        return res.status(500).json({

            message: "Failed to fetch AI configuration"

        });

    }

};


// Update AI Configuration

const updateAIConfig = async (req, res) => {

    try {

        const { id } = req.params;

        const {

            chatModel,

            temperature,

            maxOutputTokens

        } = req.body;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                message: "Invalid organization ID"

            });

        }


        const allowedModels = (

            process.env.ALLOWED_CHAT_MODELS ||

            process.env.CHAT_MODEL ||

            ""

        ).split(",")

            .map(model => model.trim())

            .filter(Boolean);


        if (!allowedModels.includes(chatModel)) {

            return res.status(400).json({

                message: "AI model is not allowed",

                allowedModels

            });

        }


        if (

            typeof temperature !== "number" ||

            !Number.isFinite(temperature) ||

            temperature < 0 ||

            temperature > 1

        ) {

            return res.status(400).json({

                message: "Temperature must be between 0 and 1"

            });

        }


        if (

            !Number.isInteger(maxOutputTokens) ||

            maxOutputTokens < 256 ||

            maxOutputTokens > 8192

        ) {

            return res.status(400).json({

                message: "Output tokens must be between 256 and 8192"

            });

        }


        const organization = await Organization.findByIdAndUpdate(

            id,

            {

                $set: {

                    "settings.ai": {

                        chatModel,

                        temperature,

                        maxOutputTokens

                    }

                }

            },

            {
                new: true
            }

        );


        if (!organization) {

            return res.status(404).json({

                message: "Organization not found"

            });

        }


        req.auditOrganizationId = organization._id;

        req.auditResourceId = organization._id.toString();


        return res.status(200).json({

            message: "AI configuration updated",

            ...getAIConfig(organization)

        });


    } catch (error) {

        console.error(error.message);

        return res.status(500).json({

            message: "Failed to update AI configuration"

        });

    }

};


// Update Organization Limits

const updateUsageLimits = async (req, res) => {

    try {

        const { id } = req.params;

        const limits = req.body;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                message: "Invalid organization ID"

            });

        }


        const allowedLimits = {

            dailyQueries: 100000,

            monthlyTokens: 1000000000,

            maxDocuments: 100000,

            maxKnowledgeBases: 10000

        };


        const keys = Object.keys(limits || {});


        if (!keys.length) {

            return res.status(400).json({

                message: "Provide at least one usage limit"

            });

        }


        const update = {};


        for (const key of keys) {

            if (!Object.hasOwn(allowedLimits, key)) {

                return res.status(400).json({

                    message: `Invalid limit: ${key}`

                });

            }


            const value = limits[key];


            if (

                !Number.isSafeInteger(value) ||

                value < 0 ||

                value > allowedLimits[key]

            ) {

                return res.status(400).json({

                    message: `Invalid value for ${key}`

                });

            }


            update[`settings.limits.${key}`] = value;

        }


        const organization = await Organization.findByIdAndUpdate(

            id,

            {
                $set: update
            },

            {
                new: true
            }

        );


        if (!organization) {

            return res.status(404).json({

                message: "Organization not found"

            });

        }


        req.auditOrganizationId = organization._id;

        req.auditResourceId = organization._id.toString();


        return res.status(200).json({

            message: "Usage limits updated",

            ...getAIConfig(organization)

        });


    } catch (error) {

        console.error(error.message);

        return res.status(500).json({

            message: "Failed to update usage limits"

        });

    }

};


// Reset Custom Limits

const resetUsageLimits = async (req, res) => {

    try {

        const { id } = req.params;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                message: "Invalid organization ID"

            });

        }


        const organization = await Organization.findByIdAndUpdate(

            id,

            {

                $unset: {

                    "settings.limits": ""

                }

            },

            {
                new: true
            }

        );


        if (!organization) {

            return res.status(404).json({

                message: "Organization not found"

            });

        }


        req.auditOrganizationId = organization._id;

        req.auditResourceId = organization._id.toString();


        return res.status(200).json({

            message: "Default subscription limits restored",

            ...getAIConfig(organization)

        });


    } catch (error) {

        return res.status(500).json({

            message: "Failed to reset usage limits"

        });

    }

};


// Get Organization Usage

const getOrganizationUsage = async (req, res) => {

    try {

        const organizationId =

            req.user.role === "super_admin"

                ? req.params.id

                : req.user.organizationId;


        if (!mongoose.isValidObjectId(organizationId)) {

            return res.status(400).json({

                message: "Invalid organization ID"

            });

        }


        const organization = await Organization.findById(

            organizationId

        );


        if (!organization) {

            return res.status(404).json({

                message: "Organization not found"

            });

        }


        const config = getAIConfig(organization);


        const [

            usage,

            totalDocuments,

            totalKnowledgeBases

        ] = await Promise.all([

            getCurrentUsage(organizationId),

            Document.countDocuments({
                organizationId
            }),

            KnowledgeBase.countDocuments({
                organizationId
            })

        ]);


        return res.status(200).json({

            organizationId,

            subscriptionPlan: config.subscriptionPlan,

            limits: config.limits,

            usage: {

                dailyQueries: usage.daily.queries,

                monthlyTokens: usage.monthly.totalTokens,

                totalDocuments,

                totalKnowledgeBases

            },

            remaining: {

                dailyQueries: Math.max(

                    0,

                    config.limits.dailyQueries -

                    usage.daily.queries

                ),

                monthlyTokens: Math.max(

                    0,

                    config.limits.monthlyTokens -

                    usage.monthly.totalTokens

                ),

                documents: Math.max(

                    0,

                    config.limits.maxDocuments -

                    totalDocuments

                ),

                knowledgeBases: Math.max(

                    0,

                    config.limits.maxKnowledgeBases -

                    totalKnowledgeBases

                )

            }

        });


    } catch (error) {

        console.error(error.message);

        return res.status(500).json({

            message: "Failed to fetch organization usage"

        });

    }

};


module.exports = {

    getOrganizationConfig,

    updateAIConfig,

    updateUsageLimits,

    resetUsageLimits,

    getOrganizationUsage

};