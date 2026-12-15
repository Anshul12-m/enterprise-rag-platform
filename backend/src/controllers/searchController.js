const mongoose = require("mongoose");

const KnowledgeBase = require(
    "../models/KnowledgeBase"
);

const vectorSearch = require(
    "../rag/retrieval/vectorSearch"
);

const keywordSearch = require(
    "../rag/retrieval/keywordSearch"
);

const hybridSearch = require(
    "../rag/retrieval/hybridSearch"
);


const searchDocuments = async (req, res) => {

    try {

        const startTime = Date.now();


        const {

            question,

            knowledgeBaseIds,

            documentIds = [],

            searchType = "hybrid",

            topK = 5

        } = req.body;


        // Question Validation

        if (
            typeof question !== "string" ||
            !question.trim() ||
            question.length > 2000
        ) {

            return res.status(400).json({

                message: "Enter a valid search question"

            });

        }


        // Knowledge Base Validation

        if (
            !Array.isArray(knowledgeBaseIds) ||
            knowledgeBaseIds.length === 0 ||
            knowledgeBaseIds.length > 10
        ) {

            return res.status(400).json({

                message: "Select 1 to 10 knowledge bases"

            });

        }


        const uniqueKbIds = [
            ...new Set(knowledgeBaseIds)
        ];


        if (!uniqueKbIds.every(
            id =>
                typeof id === "string" &&
                mongoose.isValidObjectId(id)
        )) {

            return res.status(400).json({

                message: "Invalid knowledge base ID"

            });

        }


        // Document ID Validation

        if (
            !Array.isArray(documentIds) ||
            documentIds.length > 100 ||
            !documentIds.every(
                id =>
                    typeof id === "string" &&
                    mongoose.isValidObjectId(id)
            )
        ) {

            return res.status(400).json({

                message: "Invalid document IDs"

            });

        }


        // Search Type Validation

        if (![

            "semantic",

            "keyword",

            "hybrid"

        ].includes(searchType)) {

            return res.status(400).json({

                message: "Invalid search type"

            });

        }


        // Top K Validation

        const limit = Number(topK);


        if (
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 20
        ) {

            return res.status(400).json({

                message: "Top K must be between 1 and 20"

            });

        }


        // Organization Filter

        const filter = {

            _id: {
                $in: uniqueKbIds
            },

            organizationId: req.user.organizationId

        };


        // Knowledge Base Access Control

        if (
            req.user.role !== "organization_admin"
        ) {

            filter.$or = [

                {
                    accessControl: "organization"
                },

                {
                    allowedUsers: req.user._id
                },

                {
                    createdBy: req.user._id
                }

            ];

        }


        const knowledgeBases = await KnowledgeBase.find(
            filter
        );


        if (
            knowledgeBases.length !== uniqueKbIds.length
        ) {

            return res.status(403).json({

                message: "Knowledge base access denied"

            });

        }


        const allowedIds = knowledgeBases.map(
            kb => kb._id
        );


        // Select Search Engine

        const searchEngines = {

            semantic: vectorSearch,

            keyword: keywordSearch,

            hybrid: hybridSearch

        };


        const results = await searchEngines[searchType](

            question.trim(),

            req.user.organizationId,

            allowedIds,

            limit,

            documentIds

        );


        const responseTime = Date.now() - startTime;


        return res.status(200).json({

            question: question.trim(),

            searchType,

            totalResults: results.length,

            responseTime,

            results

        });


    } catch (error) {

        console.error(
            "Search Error:",
            error.stack
        );

        return res.status(500).json({

            message: "Document search failed"

        });

    }

};


module.exports = {

    searchDocuments

};