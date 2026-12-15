const mongoose = require("mongoose");

const Document = require("../models/Document");

const documentQueue = require("../queues/documentQueue");

const {

    getQueueStatistics,

    getJobs,

    getJobDetails

} = require("../services/jobMonitoringService");


// Get Queue Overview

const getJobOverview = async (req, res) => {

    try {

        const statistics = await getQueueStatistics();


        return res.status(200).json({

            statistics

        });


    } catch (error) {

        console.error(
            "Queue Overview Error:",
            error.message
        );


        return res.status(500).json({

            message: "Failed to fetch queue statistics"

        });

    }

};


// Get All Jobs

const getAllJobs = async (req, res) => {

    try {

        const status = req.query.status || "waiting";

        const page = Number(req.query.page || 1);

        const limit = Number(req.query.limit || 20);


        const allowedStatuses = [

            "waiting",

            "active",

            "completed",

            "failed",

            "delayed",

            "paused"

        ];


        if (!allowedStatuses.includes(status)) {

            return res.status(400).json({

                message: "Invalid job status"

            });

        }


        if (

            !Number.isInteger(page) ||

            page < 1 ||

            page > 10000 ||

            !Number.isInteger(limit) ||

            limit < 1 ||

            limit > 100

        ) {

            return res.status(400).json({

                message: "Invalid pagination values"

            });

        }


        const result = await getJobs(

            status,

            page,

            limit

        );


        return res.status(200).json(result);


    } catch (error) {

        console.error(
            "Get Jobs Error:",
            error.message
        );


        return res.status(500).json({

            message: "Failed to fetch jobs"

        });

    }

};


// Get Individual Job Details

const getSingleJob = async (req, res) => {

    try {

        const { jobId } = req.params;


        const job = await getJobDetails(jobId);


        if (!job) {

            return res.status(404).json({

                message: "Job not found"

            });

        }


        let document = null;


        if (mongoose.isValidObjectId(job.documentId)) {

            document = await Document.findById(

                job.documentId

            ).select(

                "originalName organizationId knowledgeBaseId processingStatus version createdAt"

            ).populate(

                "organizationId",

                "organizationName"

            );

        }


        return res.status(200).json({

            job,

            document

        });


    } catch (error) {

        console.error(
            "Job Details Error:",
            error.message
        );


        return res.status(500).json({

            message: "Failed to fetch job details"

        });

    }

};


// Retry Failed Job

const retryFailedJob = async (req, res) => {

    try {

        const { jobId } = req.params;


        const job = await documentQueue.getJob(jobId);


        if (!job) {

            return res.status(404).json({

                message: "Job not found"

            });

        }


        const state = await job.getState();


        if (state !== "failed") {

            return res.status(409).json({

                message: "Only failed jobs can be retried"

            });

        }


        const documentId = job.data?.documentId;


        if (!mongoose.isValidObjectId(documentId)) {

            return res.status(400).json({

                message: "Invalid document ID"

            });

        }


        // Atomically claim the failed document

        const document = await Document.findOneAndUpdate(

            {

                _id: documentId,

                processingStatus: "Failed"

            },

            {

                $set: {

                    processingStatus: "Queued",

                    extractionCompleted: false,

                    errorMessage: ""

                }

            },

            {
                new: true
            }

        );


        if (!document) {

            return res.status(409).json({

                message: "Document is missing or is not available for retry"

            });

        }


        req.auditOrganizationId = document.organizationId;

        req.auditResourceId = jobId;


        try {

            // Create a fresh job with fresh retry attempts

            const newJob = await documentQueue.add(

                "process-document",

                {

                    documentId: document._id.toString()

                },

                {

                    attempts: 3,

                    backoff: {

                        type: "exponential",

                        delay: 2000

                    }

                }

            );


            return res.status(202).json({

                message: "Failed job queued successfully",

                previousJobId: jobId,

                newJobId: newJob.id,

                documentId: document._id

            });


        } catch (error) {

            await Document.updateOne(

                {

                    _id: documentId,

                    processingStatus: "Queued"

                },

                {

                    $set: {

                        processingStatus: "Failed",

                        errorMessage: "Failed to enqueue retry"

                    }

                }

            );


            throw error;

        }


    } catch (error) {

        console.error(
            "Retry Job Error:",
            error.message
        );


        return res.status(500).json({

            message: "Failed to retry job"

        });

    }

};


module.exports = {

    getJobOverview,

    getAllJobs,

    getSingleJob,

    retryFailedJob

};