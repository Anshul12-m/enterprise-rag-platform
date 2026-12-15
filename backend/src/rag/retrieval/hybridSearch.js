const vectorSearch = require("./vectorSearch");

const keywordSearch = require("./keywordSearch");

const reciprocalRankFusion = require(
    "./reciprocalRankFusion"
);

const rerankResults = require(
    "./rerankingService"
);


const hybridSearch = async (
    question,
    organizationId,
    knowledgeBaseIds,
    limit = Number(process.env.RAG_TOP_K || 5),
    documentIds = []
) => {


    const candidateLimit = Math.max(

        limit,

        Number(
            process.env.SEARCH_CANDIDATE_LIMIT || 10
        )

    );


    const results = await Promise.allSettled([

        vectorSearch(

            question,

            organizationId,

            knowledgeBaseIds,

            candidateLimit,

            documentIds

        ),

        keywordSearch(

            question,

            organizationId,

            knowledgeBaseIds,

            candidateLimit,

            documentIds

        )

    ]);


    // Both Search Engines Failed

    if (
        results[0].status === "rejected" &&
        results[1].status === "rejected"
    ) {

        console.error(
            "Vector Search Failed:",
            results[0].reason?.message
        );

        console.error(
            "Keyword Search Failed:",
            results[1].reason?.message
        );

        throw new Error("Both search engines failed");

    }


    // Semantic Search Results

    const semanticResults =

        results[0].status === "fulfilled"

            ? results[0].value

            : [];


    // Keyword Search Results

    const keywordResults =

        results[1].status === "fulfilled"

            ? results[1].value

            : [];


    if (results[0].status === "rejected") {

        console.error(
            "Semantic search unavailable:",
            results[0].reason?.message
        );

    }


    if (results[1].status === "rejected") {

        console.error(
            "Keyword search unavailable:",
            results[1].reason?.message
        );

    }


    // Combine Rankings

    const combinedResults = reciprocalRankFusion(

        [
            semanticResults,
            keywordResults
        ],

        Number(process.env.RRF_CONSTANT || 60)

    );


    // Reranking

    const finalResults = rerankResults(

        question,

        combinedResults,

        limit

    );


    console.log(
        "Semantic Results:",
        semanticResults.length
    );

    console.log(
        "Keyword Results:",
        keywordResults.length
    );

    console.log(
        "Final Results:",
        finalResults.length
    );


    return finalResults;

};


module.exports = hybridSearch;