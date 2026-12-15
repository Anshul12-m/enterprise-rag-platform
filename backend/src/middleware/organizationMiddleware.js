const Organization = require("../models/Organization");


const requireOrganization = async (req, res, next) => {

    try {

        if (!req.user?.organizationId) {

            return res.status(403).json({

                message: "Organization membership required"

            });

        }


        const organization = await Organization.findById(
            req.user.organizationId
        );


        if (!organization) {

            return res.status(404).json({

                message: "Organization not found"

            });

        }


        if (organization.status === "inactive") {

            return res.status(403).json({

                message: "Your organization has been deactivated"

            });

        }


        req.organization = organization;

        next();


    } catch (error) {

        console.error(error.message);

        return res.status(500).json({

            message: "Organization validation failed"

        });

    }

};


module.exports = requireOrganization;