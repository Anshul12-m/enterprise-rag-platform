const stopWords = new Set([

    "what",
    "is",
    "the",
    "a",
    "an",
    "of",
    "in",
    "to",
    "for",
    "how",
    "many",
    "are",
    "does",
    "do",
    "and",
    "about"

]);


const tokenize = (text) => {

    return text

        .toLowerCase()

        .split(/[^\p{L}\p{N}-]+/u)

        .filter(word =>
            word.length > 1 &&
            !stopWords.has(word)
        );

};


const rerankResults = (
    question,
    chunks,
    limit = 5
) => {

    if (!chunks.length) {

        return [];

    }


    const questionWords = [
        ...new Set(tokenize(question))
    ];


    const maxRrfScore = Math.max(

        ...chunks.map(
            chunk => chunk.rrfScore || 0
        ),

        0.000001

    );


    const rerankedChunks = chunks.map(chunk => {


        const contentWords = new Set(

            tokenize(chunk.content || "")

        );


        let matchedWords = 0;


        for (const word of questionWords) {

            if (contentWords.has(word)) {

                matchedWords++;

            }

        }


        const keywordScore = questionWords.length

            ? matchedWords / questionWords.length

            : 0;


        const normalizedRrfScore =

            (chunk.rrfScore || 0) / maxRrfScore;


        const finalScore =

            (normalizedRrfScore * 0.8) +

            (keywordScore * 0.2);


        return {

            ...chunk,

            keywordOverlapScore: keywordScore,

            rerankScore: finalScore

        };

    });


    return rerankedChunks

        .sort(
            (a, b) => b.rerankScore - a.rerankScore
        )

        .slice(0, limit);

};


module.exports = rerankResults;