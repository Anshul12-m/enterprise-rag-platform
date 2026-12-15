const { Queue } = require("bullmq");

const redisConfig = require("../config/redis");

const documentQueue = new Queue(
    "document-processing",
    {
        connection: {
            ...redisConfig,
            maxRetriesPerRequest: 1,
            enableOfflineQueue: false
        }
    }
);

documentQueue.on("error", (error) => {
    console.log("Queue Error:", error.message);
});

module.exports = documentQueue;