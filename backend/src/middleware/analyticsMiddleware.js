const requireOrganization = require(
    "./organizationMiddleware"
);

const analyticsAccess = (req, res, next) => {

    if (!req.user) {

        return res.status(401).json({
            message: "Authentication required"
        });

    }

    if (req.user.role === "super_admin") {

        return next();

    }

    if (req.user.role !== "organization_admin") {

        return res.status(403).json({
            message: "Analytics access denied"
        });

    }

    return requireOrganization(req, res, next);

};

module.exports = analyticsAccess;