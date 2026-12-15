import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import { Building2 } from "lucide-react";

import toast from "react-hot-toast";

import useAuthStore from "../store/authStore";

import {
    createOrganization,
    getOrganization
} from "../services/organizationService";


const Organization = () => {

    const navigate = useNavigate();

    const user = useAuthStore(state => state.user);

    const loadUser = useAuthStore(state => state.loadUser);

    const [organization, setOrganization] = useState(null);

    const [loading, setLoading] = useState(false);

    const [fetching, setFetching] = useState(
        Boolean(user?.organizationId)
    );

    const [formData, setFormData] = useState({

        organizationName: "",

        domain: ""

    });


    // Fetch Existing Organization

    useEffect(() => {

        const fetchOrganization = async () => {

            if (!user?.organizationId) {

                setFetching(false);
                return;

            }

            setFetching(true);

            try {

                const data = await getOrganization();

                setOrganization(
                    data.organization || data
                );

            } catch (error) {

                toast.error(
                    error.response?.data?.message ||
                    "Failed to load organization"
                );

            } finally {

                setFetching(false);

            }

        };

        fetchOrganization();

    }, [user?.organizationId]);


    // Handle Input

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData(previous => ({

            ...previous,

            [name]: value

        }));

    };


    // Create Organization

    const handleSubmit = async (event) => {

        event.preventDefault();

        setLoading(true);

        try {

            await createOrganization(formData);

            await loadUser();

            toast.success(
                "Organization created successfully"
            );

            navigate("/dashboard");

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to create organization"
            );

        } finally {

            setLoading(false);

        }

    };


    if (fetching) {

        return <p>Loading organization...</p>;

    }


    // Existing Organization

    if (user?.organizationId) {

        return (

            <div className="bg-white rounded-xl shadow-sm p-6">

                <div className="flex items-center gap-3 mb-6">

                    <Building2
                        size={32}
                        className="text-blue-600"
                    />

                    <h1 className="text-2xl font-bold">
                        Organization Details
                    </h1>

                </div>

                {organization ? (

                    <div className="space-y-4">

                        <p>
                            <strong>Organization Name:</strong>{" "}
                            {organization.organizationName}
                        </p>

                        <p>
                            <strong>Domain:</strong>{" "}
                            {organization.domain}
                        </p>

                        <p>
                            <strong>Subscription Plan:</strong>{" "}
                            {organization.subscriptionPlan}
                        </p>

                        <p>
                            <strong>Organization ID:</strong>{" "}
                            {organization._id}
                        </p>

                    </div>

                ) : (

                    <p>Organization details unavailable.</p>

                )}

            </div>

        );

    }


    // New Organization Form

    return (

        <div className="max-w-lg mx-auto mt-10 bg-white rounded-xl shadow p-8">

            <Building2
                size={40}
                className="text-blue-600 mb-4"
            />

            <h1 className="text-2xl font-bold">
                Create Organization
            </h1>

            <p className="text-slate-500 mt-2 mb-6">
                Set up your organization to get started.
            </p>

            <form
                onSubmit={handleSubmit}
                className="space-y-4"
            >

                <div>

                    <label className="block mb-2 font-medium">
                        Organization Name
                    </label>

                    <input
                        type="text"
                        name="organizationName"
                        value={formData.organizationName}
                        onChange={handleChange}
                        placeholder="ABC Technologies"
                        required
                        className="w-full border border-slate-300 rounded-lg p-3"
                    />

                </div>

                <div>

                    <label className="block mb-2 font-medium">
                        Domain
                    </label>

                    <input
                        type="text"
                        name="domain"
                        value={formData.domain}
                        onChange={handleChange}
                        placeholder="abctech.com"
                        required
                        className="w-full border border-slate-300 rounded-lg p-3"
                    />

                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white p-3 rounded-lg"
                >

                    {loading
                        ? "Creating..."
                        : "Create Organization"}

                </button>

            </form>

        </div>

    );

};

export default Organization;