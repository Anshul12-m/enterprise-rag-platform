const mongoose = require("mongoose");

const AuditLog = require("../models/AuditLog");


const getAuditLogs = async (req, res) => {

    try {

        const {

            action,

            status,

            userId,

            organizationId,

            startDate,

            endDate

        } = req.query;


        const page = Number(req.query.page || 1);

        const limit = Number(req.query.limit || 20);


        if (

            !Number.isSafeInteger(page) ||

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


        const filter = {};


        // Tenant Isolation

        if (req.user.role !== "super_admin") {

            filter.organizationId =
                req.user.organizationId;

        } else if (organizationId) {

            if (
                typeof organizationId !== "string" ||
                !mongoose.isValidObjectId(organizationId)
            ) {

                return res.status(400).json({

                    message: "Invalid organization ID"

                });

            }

            filter.organizationId = organizationId;

        }


        // Action Filter

        if (action) {

            if (
                typeof action !== "string" ||
                action.length > 100
            ) {

                return res.status(400).json({
                    message: "Invalid action"
                });

            }

            filter.action = action;

        }


        // Status Filter

        if (status) {

            if (!["success", "failed"].includes(status)) {

                return res.status(400).json({

                    message: "Invalid status"

                });

            }

            filter.status = status;

        }


        // User Filter

        if (userId) {

            if (
                typeof userId !== "string" ||
                !mongoose.isValidObjectId(userId)
            ) {

                return res.status(400).json({

                    message: "Invalid user ID"

                });

            }

            filter.userId = userId;

        }


        // Date Filter

        if (startDate || endDate) {

            filter.timestamp = {};

            if (startDate) {

                const date = new Date(startDate);

                if (Number.isNaN(date.getTime())) {

                    return res.status(400).json({

                        message: "Invalid start date"

                    });

                }

                filter.timestamp.$gte = date;

            }

            if (endDate) {

                const date = new Date(endDate);

                if (Number.isNaN(date.getTime())) {

                    return res.status(400).json({

                        message: "Invalid end date"

                    });

                }

                if (/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {

                    date.setUTCHours(23, 59, 59, 999);

                }

                filter.timestamp.$lte = date;

            }

        }


        const skip = (page - 1) * limit;


        const [logs, total] = await Promise.all([

            AuditLog.find(filter)

                .populate("userId", "name role")

                .populate(
                    "organizationId",
                    "organizationName"
                )

                .sort({
                    timestamp: -1,
                    _id: -1
                })

                .skip(skip)

                .limit(limit)

                .lean(),

            AuditLog.countDocuments(filter)

        ]);


        return res.status(200).json({

            total,

            page,

            limit,

            totalPages: Math.ceil(total / limit),

            logs

        });

    } catch (error) {

        console.error(
            "Audit Logs Error:",
            error.message
        );

        return res.status(500).json({

            message: "Failed to fetch audit logs"

        });

    }

};


module.exports = {

    getAuditLogs

};