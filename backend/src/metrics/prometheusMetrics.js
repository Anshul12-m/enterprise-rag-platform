const client = require("prom-client");

const register = new client.Registry();

// Default Node.js Metrics

client.collectDefaultMetrics({
    register
});


// Total HTTP Requests

const httpRequestsTotal = new client.Counter({

    name: "http_requests_total",

    help: "Total number of HTTP requests",

    labelNames: ["method", "route", "status_code"],

    registers: [register]

});


// HTTP Response Time

const httpRequestDuration = new client.Histogram({

    name: "http_request_duration_seconds",

    help: "HTTP request duration in seconds",

    labelNames: ["method", "route", "status_code"],

    buckets: [
        0.01,
        0.05,
        0.1,
        0.5,
        1,
        2,
        5,
        10,
        30,
        60,
        120
    ],

    registers: [register]

});


// Active HTTP Requests

const httpRequestsInProgress = new client.Gauge({

    name: "http_requests_in_progress",

    help: "Number of HTTP requests currently processing",

    registers: [register]

});


// Total HTTP Errors

const httpErrorsTotal = new client.Counter({

    name: "http_errors_total",

    help: "Total number of failed HTTP requests",

    labelNames: ["method", "route", "status_code"],

    registers: [register]

});


module.exports = {

    register,

    httpRequestsTotal,

    httpRequestDuration,

    httpRequestsInProgress,

    httpErrorsTotal

};