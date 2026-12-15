const Document = require("../../backend/src/models/Document");

const {
    downloadFromS3
} = require("../../backend/src/services/s3Service");

const extractText = require(
    "../../backend/src/services/textExtractionService"
);

const indexDocument = require(
    "../../backend/src/services/documentIndexingService"
);

const documentProcessor = async (job) => {

    const { documentId } = job.data;

    try {

        const document = await Document.findById(documentId);

        if (!document) {
            throw new Error("Document not found");
        }

        await Document.findByIdAndUpdate(documentId, {
            processingStatus: "Extracting Text",
            extractionCompleted: false,
            errorMessage: ""
        });

        console.log("Processing document:", documentId);

        // Download document from AWS S3

        const buffer = await downloadFromS3(
            document.storagePath
        );

        // Extract text from document

        const { text, pages } = await extractText(
            buffer,
            document.fileType
        );

        await Document.findByIdAndUpdate(documentId, {
            extractedText: text,
            extractedPages: pages,
            extractionCompleted: true
        });

        // Chunking, embeddings and vector indexing

        await indexDocument(document, pages);

        console.log("Document processed successfully:", documentId);

        return {
            documentId,
            status: "Completed"
        };

    } catch (error) {

        await Document.findByIdAndUpdate(documentId, {
            processingStatus: "Failed",
            errorMessage: error.message
        });

        console.error("Document processing failed:", error.message);

        throw error;
    }
};

module.exports = documentProcessor;