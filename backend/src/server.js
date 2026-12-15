const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");
const multer = require("multer")
const path = require('path');
require("dotenv").config({
    path: path.join(__dirname, "../.env")

})
const metricsMiddleware = require("./middleware/metricsMiddleware")
const {register} = require("./metrics/prometheusMetrics")
const connectDB = require("./config/db");
const authRouter = require("./routes/authRoutes");
const organizationRouter = require("./routes/organizationRoutes");
const userRouter = require("./routes/userRoutes");
const knowledgeBaseRouter = require("./routes/knowledgeBaseRoutes");
const documentRouter = require("./routes/documentsRoutes");
const aiRouter = require("./routes/aiRoutes");
const conversationRouter = require("./routes/conversationRoutes");
const searchRouter = require("./routes/searchRoutes");
const analyticsRouter = require("./routes/analyticsRoutes");
const adminRouter = require("./routes/adminRoutes");
const auditLogRouter = require("./routes/auditLogroutes");
const aiConfigRouter = require("./routes/aiConfigRoutes");
const jobRouter = require("./routes/jobRoutes");
const app = express()
// Health Check API

app.get("/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  return res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "healthy" : "unhealthy",
    service: "enterprise-rag-backend",
    database: databaseConnected ? "connected" : "disconnected",
    environment: process.env.NODE_ENV || "development",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});
app.use(metricsMiddleware)
app.use(cors());
app.use(express.json());
app.get("/",(req,res) => {
    res.send("RAG Platform Backend Running");
});
app.get("/metrics", async (req, res) => {

    try {

        res.setHeader(
            "Content-Type",
            register.contentType
        );

        res.end(await register.metrics());

    } catch (error) {

        res.status(500).send(
            "Unable to collect metrics"
        );

    }

});

app.use("/api/admin/jobs", jobRouter);
app.use("/api", aiConfigRouter);
app.use("/api/admin", adminRouter);
app.use("/api", analyticsRouter);
app.use("/api", auditLogRouter);
app.use('/api', searchRouter)
app.use('/',authRouter);
app.use('/',organizationRouter);
app.use('/',userRouter);
app.use('/',knowledgeBaseRouter);
app.use('/',documentRouter);
app.use('/api',aiRouter);
app.use('/api',conversationRouter)

// Error Handler

app.use((err, req, res, next) => {

    if (err instanceof multer.MulterError) {

        return res.status(400).json({
            message: err.message
        });

    }

    if (err.message === "File type not allowed") {

        return res.status(400).json({
            message: err.message
        });

    }

    console.log(err.message);

    res.status(500).json({
        message: "Internal server error"
    });

});



const PORT = process.env.PORT || 5000;

const  startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log("Server running on port" + PORT)
    })
}
startServer();