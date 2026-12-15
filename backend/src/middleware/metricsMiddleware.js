const {

    httpRequestsTotal,

    httpRequestDuration,

    httpRequestsInProgress,

    httpErrorsTotal

} = require("../metrics/prometheusMetrics");


const metricsMiddleware = (req, res, next) => {

    // Ignore monitoring endpoints

    if (req.path === "/metrics" || req.path === "/health") {

        return next();

    }


    // Start Timer

    const startTime = process.hrtime.bigint();


    // Increase Active Requests

    httpRequestsInProgress.inc();


    let recorded = false;


    const recordMetrics = (statusCode) => {

        if (recorded) return;

        recorded = true;


        // Calculate Response Time

        const duration = Number(
            process.hrtime.bigint() - startTime
        ) / 1e9;


        // Use Route Pattern Instead of Actual URL

        const route = req.route?.path
            ? `${req.baseUrl || ""}${req.route.path}`
            : "unmatched";


        const labels = {

            method: req.method,

            route: route,

            status_code: String(statusCode)

        };


        // Increase Total Requests

        httpRequestsTotal.inc(labels);


        // Record Response Time

        httpRequestDuration.observe(labels, duration);


        // Decrease Active Requests

        httpRequestsInProgress.dec();


        // Record Errors

        if (statusCode >= 400) {

            httpErrorsTotal.inc(labels);

        }

    };


    // Request Completed

    res.once("finish", () => {

        recordMetrics(res.statusCode);

    });


    // Connection Closed

    res.once("close", () => {

        if (!res.writableFinished) {

            recordMetrics(499);

        }

    });


    next();

};


module.exports = metricsMiddleware;