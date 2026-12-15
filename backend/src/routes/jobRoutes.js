const express = require("express");

const protect = require("../middleware/authMiddleware");

const superAdminOnly = require(
    "../middleware/superAdminMiddleware"
);

const auditMiddleware = require(
    "../middleware/auditMiddleware"
);


const {

    getJobOverview,

    getAllJobs,

    getSingleJob,

    retryFailedJob

} = require("../controllers/jobController");


const jobRouter = express.Router();


jobRouter.use(

    protect,

    superAdminOnly

);


// Queue Statistics

jobRouter.get(

    "/overview",

    getJobOverview

);


// Get Jobs

jobRouter.get(

    "/",

    getAllJobs

);


// Get Job Details

jobRouter.get(

    "/:jobId",

    getSingleJob

);


// Retry Failed Job

jobRouter.post(

    "/:jobId/retry",

    auditMiddleware(

        "DOCUMENT_JOB_RETRIED",

        "Job"

    ),

    retryFailedJob

);


module.exports = jobRouter;