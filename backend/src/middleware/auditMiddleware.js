const createAuditLog = require(
    "../services/auditLogService"
);


const auditMiddleware = (action, resource) => {

    return (req, res, next) => {

        res.once("finish", () => {

            const status = res.statusCode >= 200 &&
                res.statusCode < 300
                ? "success"
                : "failed";


            createAuditLog({

                organizationId:
                    req.auditOrganizationId ||
                    req.user?.organizationId ||
                    null,

                userId:
                    req.user?._id || null,

                action,

                resource,

                resourceId:
                    req.auditResourceId ||
                    req.params.id ||
                    null,

                status,

                ipAddress: req.ip,

                method: req.method,

                metadata: {

                    statusCode: res.statusCode

                }

            });

        });

        next();

    };

};


module.exports = auditMiddleware;