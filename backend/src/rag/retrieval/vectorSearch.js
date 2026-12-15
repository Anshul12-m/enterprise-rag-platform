const mongoose = require("mongoose");

const DocumentChunk = require("../../models/DocumentChunk");

const generateEmbedding = require(
    "../embeddings/embeddingService"
);


const vectorSearch = async (
    question,
    organizationId,
    knowledgeBaseIds,
    limit = 10,
    documentIds = []
) => {

    if (
        typeof question !== "string" ||
        !question.trim()
    ) {

        throw new Error("Invalid search question");

    }

    if (!knowledgeBaseIds.length) {

        return [];

    }


    // Generate Question Embedding

    const queryEmbedding = await generateEmbedding(
        question,
        "RETRIEVAL_QUERY"
    );


    const orgId = new mongoose.Types.ObjectId(
        organizationId
    );

    const kbIds = knowledgeBaseIds.map(
        id => new mongoose.Types.ObjectId(id)
    );


    // Metadata Filters

    const filter = {

        organizationId: orgId,

        knowledgeBaseId: {
            $in: kbIds
        }

    };


    if (documentIds.length > 0) {

        filter.documentId = {

            $in: documentIds.map(
                id => new mongoose.Types.ObjectId(id)
            )

        };

    }


    const threshold = Number(
        process.env.VECTOR_SCORE_THRESHOLD || 0.65
    );


    const results = await DocumentChunk.aggregate([

        {
            $vectorSearch: {

                index: "document_vector_index",

                path: "embedding",

                queryVector: queryEmbedding,

                numCandidates: Math.max(100, limit * 20),

                limit: limit * 2,

                filter

            }
        },

        {
            $set: {

                score: {
                    $meta: "vectorSearchScore"
                }

            }
        },

        {
            $match: {

                score: {
                    $gte: threshold
                }

            }
        },

        {
            $lookup: {

                from: "documents",

                localField: "documentId",

                foreignField: "_id",

                as: "document"

            }
        },

        {
            $unwind: "$document"
        },

        {
            $match: {

                "document.processingStatus": "Completed",

                "document.organizationId": orgId,

                "document.knowledgeBaseId": {
                    $in: kbIds
                }

            }
        },

        {
            $limit: limit
        },

        {
            $project: {

                content: 1,

                documentId: 1,

                knowledgeBaseId: 1,

                chunkIndex: 1,

                pageNumber: 1,

                metadata: 1,

                score: 1

            }
        }

    ]);


    console.log(
        "Vector Search Results:",
        results.length
    );


    return results;

};


module.exports = vectorSearch;