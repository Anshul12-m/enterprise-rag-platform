const AuditLog = require("../models/AuditLog");


const createAuditLog = async ({

    organizationId = null,

    userId = null,

    action,

    resource,

    resourceId = null,

    status = "success",

    ipAddress = "",

    method = "",

    metadata = {}

}) => {

    try {

        const log = await AuditLog.create({

            organizationId,

            userId,

            action,

            resource,

            resourceId,

            status,

            ipAddress,

            method,

            metadata

        });

        return log;

    } catch (error) {

        console.error(
            "Audit Log Error:",
            error.message
        );

        return null;

    }

};


module.exports = createAuditLog;