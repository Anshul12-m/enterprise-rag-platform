const path = require("path");

const {
    createRequire
} = require("module");

const backendRequire = createRequire(
    path.join(__dirname, "../../backend/package.json")
);

backendRequire("dotenv").config({
    path: path.join(__dirname, "../../backend/.env")
});

const { Worker } = backendRequire("bullmq");

const connectDB = require(
    "../../backend/src/config/db"
);

const redisConfig = require(
    "../../backend/src/config/redis"
);

const documentProcessor = require(
    "../processors/documentProcessor"
);

const startWorker = async () => {

    await connectDB();

    const worker = new Worker(

        "document-processing",

        documentProcessor,

        {
            connection: {
                ...redisConfig,
                maxRetriesPerRequest: null
            },

            concurrency: 1
        }

    );

    worker.on("completed", (job) => {

        console.log(`Job ${job.id} completed successfully`);

    });

    worker.on("failed", (job, error) => {

        console.error(
            `Job ${job?.id} failed:`,
            error.message
        );

    });

    worker.on("error", (error) => {

        console.error("Worker error:", error.message);

    });

    console.log("Document Worker Started Successfully");

    const shutdown = async () => {

        console.log("Stopping document worker...");

        await worker.close();

        await backendRequire("mongoose").disconnect();

        process.exit(0);
    };

    process.once("SIGTERM", shutdown);
    process.once("SIGINT", shutdown);
};

startWorker().catch((error) => {

    console.error("Worker startup failed:", error.message);

    process.exit(1);

});