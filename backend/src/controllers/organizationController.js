const Organization = require("../models/Organization");
const User = require("../models/User");

// Create Organization
const createOrganization = async (req, res) => {
    try {
        const { organizationName, domain } = req.body;

        if (!organizationName) {
            return res.status(400).json({
                message: "Organization name is required"
            });
        }

        if (req.user.organizationId) {
            return res.status(400).json({
                message: "You already belong to an organization"
            });
        }

        if (req.user.role !== "employee") {
            return res.status(403).json({
                message: "Organization creation not allowed"
            });
        }

        const organization = await Organization.create({
            organizationName,
            domain,
            createdBy: req.user._id
        });

        await User.findByIdAndUpdate(req.user._id, {
            organizationId: organization._id,
            role: "organization_admin"
        });

        res.status(201).json({
            message: "Organization created successfully",
            organization
        });

    } catch (error) {
        res.status(500).json({
            message: "Organization creation failed"
        });
    }
};

// Get Own Organization
const getOrganization = async (req, res) => {
    try {
        const organization = await Organization.findById(
            req.user.organizationId
        );

        if (!organization) {
            return res.status(404).json({
                message: "Organization not found"
            });
        }

        res.status(200).json(organization);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch organization"
        });
    }
};

module.exports = {
    createOrganization,
    getOrganization
};