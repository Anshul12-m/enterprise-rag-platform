const Document = require("../models/Document");
const DocumentChunk = require("../models/DocumentChunk");
const createChunks = require("../rag/chunking/textChunker");
const generateEmbedding = require("../rag/embeddings/embeddingService");

const indexDocument = async (document,pages) => {
    // update status

    await Document.findByIdAndUpdate(
        document._id,
        {
            processingStatus: "Chunking"
        }
    );

    //Create chunks
    const chunks = createChunks(
        pages,
        1000,
        200
    );
    if(chunks.length === 0) {
        throw new Error("No chunks generated");
    }
    console.log("Total Chunks:", chunks.length);

    // Update status
    await Document.findByIdAndUpdate(
        document._id,
        {
            processingStatus: "Generating Embeddings"
        }
    );

    const chunkRecords = [];

    // Generate embeddings
    for (const chunk of chunks) {
        const embedding = await generateEmbedding(
            chunk.content,
            "RETRIEVAL_DOCUMENT"
        );
        if (embedding.length !== 768) {
            throw new Error("Invalid embedding dimensions");

        }
        chunkRecords.push({
            organizationId: document.organizationId,
            knowledgeBaseId: document.knowledgeBaseId,
            documentId: document._id,
            chunkIndex: chunk.chunkIndex,
            content: chunk.content,
            embedding: embedding,
            pageNumber: chunk.pageNumber,
            metadata: {
                originalName: document.originalName,
                fileType: document.fileType,
                version: document.version,
                embeddingModel: process.env.EMBEDDING_MODEL
            }

        });
        console.log("Embedding Generated:", chunk.chunkIndex)
    }

    //Update indexing status

    await Document.findByIdAndUpdate(
        document._id,
        {
            processingStatus: "Indexing"
        }
    );

    //Remove old chunks
    await DocumentChunk.deleteMany({
        documentId: document._id,
        oraganizationId: document.oraganizationId
    });

    //Save new chunks

    await DocumentChunk.insertMany(chunkRecords);

    //Complete processing

    await Document.findByIdAndUpdate(
        document._id,
        {
            processingStatus: "Completed",
            errorMessage: ""
        }
    );
    console.log("Document Indexed Successfully:",
        document.originalName
    );
    return chunks.length
}

module.exports = indexDocument;