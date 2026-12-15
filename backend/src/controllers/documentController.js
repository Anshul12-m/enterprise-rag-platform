const mongoose = require("mongoose");
const queueDocument = require(
    "../services/documentProcessingService"
);
const Document = require("../models/Document");

const {

    uploadToS3,

    deleteFromS3,

    generateSignedUrl

} = require("../services/s3Service");

const path = require("path");


// Upload Documents

const uploadDocuments = async (req, res) => {

    try {

        if (!req.files || req.files.length === 0) {

            return res.status(400).json({
                message: "Please upload a document"
            });

        }

        const results = [];

        for (const file of req.files) {

            let storagePath;

            let document;

            try {

                // Upload to AWS S3

                storagePath = await uploadToS3(
                    file,
                    req.user.organizationId,
                    req.knowledgeBase._id
                );

                // Save Metadata in MongoDB

                document = await Document.create({

                    organizationId:
                        req.user.organizationId,

                    knowledgeBaseId:
                        req.knowledgeBase._id,

                    uploadedBy:
                        req.user._id,

                    originalName:
                        file.originalname,

                    storagePath: storagePath,

                    fileType:
                        path.extname(file.originalname)
                            .toLowerCase()
                            .slice(1),

                    fileSize: file.size,

                    processingStatus: "Uploaded",

                    version: 1

                });

                // Add Document to Queue

                await queueDocument(document._id);

                results.push({

                    success: true,

                    documentId: document._id,

                    originalName: document.originalName,

                    processingStatus: "Queued"

                });

            } catch (error) {

                // Delete S3 file only if database record
                // was not created.

                if (storagePath && !document) {

                    await deleteFromS3(storagePath)
                        .catch(console.error);

                }

                console.log(error.message);

                results.push({

                    success: false,

                    documentId: document?._id,

                    originalName: file.originalname,

                    message: document
                        ? "Document saved but queueing failed"
                        : "Document upload failed"

                });

            }

        }

        const allAccepted = results.every(
            item => item.success
        );

        res.status(allAccepted ? 202 : 207).json({

            message: allAccepted
                ? "Documents accepted for processing"
                : "One or more documents failed",

            documents: results

        });

    } catch (error) {

        res.status(500).json({
            message: "Document upload failed"
        });

    }

};


// Get All Documents

const getDocuments = async (req, res) => {

    try {

        const documents = await Document.find({

            organizationId:
                req.user.organizationId,

            knowledgeBaseId:
                req.knowledgeBase._id

        }).select(
            "-storagePath -extractedPages -extractedText -errorMessage"
        );

        res.status(200).json(documents);

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch documents"
        });

    }

};


// Get Single Document

const getDocumentById = async (req, res) => {

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {

            return res.status(400).json({
                message: "Invalid document ID"
            });

        }

        const document = await Document.findOne({

            _id: req.params.id,

            organizationId:
                req.user.organizationId,

            knowledgeBaseId:
                req.knowledgeBase._id

        }).select(
            "-storagePath -extractedPages -extractedText -errorMessage"
        );

        if (!document) {

            return res.status(404).json({
                message: "Document not found"
            });

        }

        res.status(200).json(document);

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch document"
        });

    }

};


// Document Download URL

const previewDocument = async (req, res) => {

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {

            return res.status(400).json({
                message: "Invalid document ID"
            });

        }

        const document = await Document.findOne({

            _id: req.params.id,

            organizationId:
                req.user.organizationId,

            knowledgeBaseId:
                req.knowledgeBase._id

        });

        if (!document) {

            return res.status(404).json({
                message: "Document not found"
            });

        }

        const url = await generateSignedUrl(
            document.storagePath
        );

        res.status(200).json({

            originalName: document.originalName,

            url: url,

            expiresIn: 300

        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to generate document URL"
        });

    }

};

const reprocessDocument = async (req, res) => {

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {

            return res.status(400).json({
                message: "Invalid document ID"
            });

        }

        const document = await Document.findOne({

            _id: req.params.id,

            organizationId: req.user.organizationId,

            knowledgeBaseId: req.knowledgeBase._id

        });

        if (!document) {

            return res.status(404).json({
                message: "Document not found"
            });

        }

       const activeStatuses = [
        "Queued",
        "Chunking",
        "Generating Embeddings",
        "Indexing"
       ];
       if(activeStatuses.includes(
        document.processingStatus
       ) || (document.processingStatus === "Extracting Text" && !document.extractionCompleted)) {
        return res.status(409).json({
            message: "Document is already processing"
        })
       }
        await queueDocument(document._id);

        res.status(202).json({

            message: "Document queued for processing",

            documentId: document._id

        });

    } catch (error) {

        res.status(500).json({
            message: "Document reprocessing failed"
        });

    }

};


module.exports = {

    uploadDocuments,

    getDocuments,

    getDocumentById,

    previewDocument,
    reprocessDocument

};