const gemini = require("../../config/gemini");

const generateEmbedding = async (
    text,
    taskType = "RETRIEVAL_DOCUMENT"
) => {

    if (typeof text !== "string" || !text.trim()) {
        throw new Error("Embedding input must be a valid string");
    }

    const response = await gemini.models.embedContent({

        model: process.env.EMBEDDING_MODEL,

        contents: text.trim(),

        config: {

            taskType,

            outputDimensionality: Number(
                process.env.EMBEDDING_DIMENSIONS
            )

        }

    });

    return response.embeddings[0].values;

};

module.exports = generateEmbedding;