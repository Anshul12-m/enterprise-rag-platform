const reciprocalRankFusion = (
    resultLists,
    k = 60
) => {

    const resultMap = new Map();


    resultLists.forEach((results, listIndex) => {

        const searchType = listIndex === 0

            ? "semantic"

            : "keyword";


        results.forEach((chunk, index) => {

            const id = chunk._id.toString();

            const rank = index + 1;

            const score = 1 / (k + rank);


            if (!resultMap.has(id)) {

                resultMap.set(id, {

                    ...chunk,

                    rrfScore: 0,

                    semanticScore: null,

                    keywordScore: null,

                    matchedBy: []

                });

            }


            const existingChunk = resultMap.get(id);


            existingChunk.rrfScore += score;

            existingChunk.matchedBy.push(searchType);


            if (searchType === "semantic") {

                existingChunk.semanticScore = chunk.score;

            } else {

                existingChunk.keywordScore = chunk.score;

            }

        });

    });


    return Array.from(resultMap.values()).sort(

        (a, b) => b.rrfScore - a.rrfScore

    );

};


module.exports = reciprocalRankFusion;