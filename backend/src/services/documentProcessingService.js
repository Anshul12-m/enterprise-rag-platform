const Document = require("../models/Document");

const documentQueue = require(
    "../queues/documentQueue"
);

const queueDocument = async (documentId) => {

    await Document.findByIdAndUpdate(
        documentId,
        {
            processingStatus: "Queued",
            extractionCompleted: false,
            errorMessage: ""
        }
    );

    try {

        await documentQueue.add(

            "process-document",

            {
                documentId: documentId.toString()
            },

            {
                attempts: 3,

                backoff: {
                    type: "exponential",
                    delay: 2000
                }
            }

        );

    } catch (error) {

        await Document.findByIdAndUpdate(
            documentId,
            {
                processingStatus: "Failed",
                errorMessage: error.message
            }
        );

        throw error;

    }

};

module.exports = queueDocument;