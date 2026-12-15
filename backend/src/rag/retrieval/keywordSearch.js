const mongoose = require("mongoose");

const DocumentChunk = require("../../models/DocumentChunk");


const keywordSearch = async (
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


    const orgId = new mongoose.Types.ObjectId(
        organizationId
    );

    const kbIds = knowledgeBaseIds.map(
        id => new mongoose.Types.ObjectId(id)
    );


    const filters = [

        {
            equals: {

                path: "organizationId",

                value: orgId

            }
        },

        {
            in: {

                path: "knowledgeBaseId",

                value: kbIds

            }
        }

    ];


    if (documentIds.length > 0) {

        filters.push({

            in: {

                path: "documentId",

                value: documentIds.map(
                    id => new mongoose.Types.ObjectId(id)
                )

            }

        });

    }


    const results = await DocumentChunk.aggregate([

        {
            $search: {

                index: "document_keyword_index",

                compound: {

                    must: [

                        {
                            text: {

                                query: question,

                                path: "content"

                            }
                        }

                    ],

                    filter: filters

                }

            }
        },

        {
            $set: {

                score: {
                    $meta: "searchScore"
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


    return results;

};


module.exports = keywordSearch;