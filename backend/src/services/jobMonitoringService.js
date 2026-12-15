const documentQueue = require("../queues/documentQueue");


// Get Queue Statistics

const getQueueStatistics = async () => {

    const counts = await documentQueue.getJobCounts(

        "waiting",

        "active",

        "completed",

        "failed",

        "delayed",

        "paused"

    );


    return {

        queueName: documentQueue.name,

        waiting: counts.waiting || 0,

        active: counts.active || 0,

        completed: counts.completed || 0,

        failed: counts.failed || 0,

        delayed: counts.delayed || 0,

        paused: counts.paused || 0,

        total: Object.values(counts).reduce(

            (sum, count) => sum + count,

            0

        )

    };

};


// Format Job Information

const formatJob = async (job) => {

    const state = await job.getState();


    return {

        jobId: job.id,

        name: job.name,

        documentId: job.data?.documentId || null,

        status: state,

        attemptsMade: job.attemptsMade,

        maxAttempts: job.opts.attempts || 1,

        progress: job.progress,

        failureMessage: state === "failed"
            ? "Document processing failed"
            : null,

        createdAt: job.timestamp
            ? new Date(job.timestamp)
            : null,

        processedAt: job.processedOn
            ? new Date(job.processedOn)
            : null,

        finishedAt: job.finishedOn
            ? new Date(job.finishedOn)
            : null,

        processingTime:

            job.processedOn && job.finishedOn

                ? job.finishedOn - job.processedOn

                : null

    };

};


// Get Jobs With Pagination

const getJobs = async (
    status,
    page = 1,
    limit = 20
) => {

    const start = (page - 1) * limit;

    const end = start + limit - 1;


    const [jobs, counts] = await Promise.all([

        documentQueue.getJobs(

            [status],

            start,

            end,

            false

        ),

        documentQueue.getJobCounts(status)

    ]);


    const formattedJobs = await Promise.all(

        jobs.map(formatJob)

    );


    const total = counts[status] || 0;


    return {

        status,

        page,

        limit,

        total,

        totalPages: Math.ceil(total / limit),

        jobs: formattedJobs

    };

};


// Get Single Job

const getJobDetails = async (jobId) => {

    const job = await documentQueue.getJob(jobId);


    if (!job) {

        return null;

    }


    return formatJob(job);

};


module.exports = {

    getQueueStatistics,

    getJobs,

    getJobDetails

};