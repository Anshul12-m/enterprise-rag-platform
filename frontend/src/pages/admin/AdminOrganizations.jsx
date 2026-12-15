import { useEffect, useState } from "react";

import {

    Search,
    RefreshCw,
    Building2,
    Eye,
    X,
    LoaderCircle

} from "lucide-react";

import toast from "react-hot-toast";

import AdminStatusBadge from
    "../../components/admin/AdminStatusBadge";

import {

    getAllOrganizations,
    getOrganizationDetails,
    updateOrganizationStatus,
    updateSubscriptionPlan

} from "../../services/adminService";


const AdminOrganizations = () => {

    const [organizations, setOrganizations] = useState([]);

    const [search, setSearch] = useState("");

    const [statusFilter, setStatusFilter] = useState("all");

    const [loading, setLoading] = useState(true);

    const [busyId, setBusyId] = useState(null);

    const [selectedOrganization, setSelectedOrganization] =
        useState(null);

    const [error, setError] = useState("");


    const fetchOrganizations = async () => {

        try {


            setError("");

            const data = await getAllOrganizations();

            setOrganizations(data.organizations || []);

        } catch (error) {

            const message =
                error.response?.data?.message ||
                "Failed to fetch organizations";

            setError(message);

            toast.error(message);

        } finally {

            setLoading(false);

        }

    };

useEffect(() => {
    const timer = setTimeout(() => {
        fetchOrganizations();
    }, 0);

    return () => clearTimeout(timer);
}, []);

    // Search and Filter

    const filteredOrganizations = organizations.filter(
        (organization) => {

            const text = search.toLowerCase();

            const matchesSearch =

                organization.organizationName
                    ?.toLowerCase().includes(text) ||

                organization.domain
                    ?.toLowerCase().includes(text);


            const matchesStatus =

                statusFilter === "all" ||

                (organization.status || "active")
                    === statusFilter;


            return matchesSearch && matchesStatus;

        }
    );


    // Update Status

    const handleStatusChange = async (organization) => {

        const newStatus =

            (organization.status || "active") === "active"

                ? "inactive"

                : "active";


        const confirmed = window.confirm(

            `Change ${organization.organizationName}
            status to ${newStatus}?`

        );


        if (!confirmed) return;


        try {

            setBusyId(organization._id);

            await updateOrganizationStatus(

                organization._id,

                newStatus

            );


            setOrganizations(previous =>

                previous.map(item =>

                    item._id === organization._id

                        ? { ...item, status: newStatus }

                        : item

                )

            );


            toast.success("Organization status updated");

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Failed to update status"

            );

        } finally {

            setBusyId(null);

        }

    };


    // Update Subscription

    const handlePlanChange = async (id, plan) => {

        try {

            setBusyId(id);

            await updateSubscriptionPlan(id, plan);


            setOrganizations(previous =>

                previous.map(item =>

                    item._id === id

                        ? { ...item, subscriptionPlan: plan }

                        : item

                )

            );


            toast.success("Subscription plan updated");

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Failed to update subscription"

            );

        } finally {

            setBusyId(null);

        }

    };


    // View Details

    const handleViewDetails = async (id) => {

        try {

            setBusyId(id);

            const data = await getOrganizationDetails(id);

            setSelectedOrganization(data);

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Failed to fetch organization details"

            );

        } finally {

            setBusyId(null);

        }

    };


    return (

        <div className="space-y-6">

            <div className="flex flex-wrap justify-between
            items-center gap-4">

                <div>

                    <h1 className="text-2xl font-bold">

                        Manage Organizations

                    </h1>

                    <p className="text-slate-500 mt-1">

                        Manage organizations and subscriptions

                    </p>

                </div>

                <button

                    onClick={fetchOrganizations}

                    disabled={loading || busyId !== null}

                    className="flex items-center gap-2
                    bg-blue-600 text-white px-4 py-2
                    rounded-lg disabled:opacity-50"

                >

                    <RefreshCw size={18} />

                    Refresh

                </button>

            </div>


            {/* Search and Filter */}

            <div className="bg-white p-4 rounded-xl
            border border-slate-200 flex flex-wrap gap-4">

                <div className="flex items-center gap-2
                border rounded-lg px-3 flex-1 min-w-52">

                    <Search size={18} />

                    <input

                        type="text"

                        placeholder="Search organizations..."

                        value={search}

                        onChange={e => setSearch(e.target.value)}

                        className="w-full py-2 outline-none"

                    />

                </div>


                <select

                    value={statusFilter}

                    onChange={e =>
                        setStatusFilter(e.target.value)
                    }

                    className="border rounded-lg px-4 py-2"

                >

                    <option value="all">All Status</option>

                    <option value="active">Active</option>

                    <option value="inactive">Inactive</option>

                </select>

            </div>


            {/* Organizations Table */}

            <div className="bg-white rounded-xl
            border border-slate-200 overflow-x-auto">

                {loading ? (

                    <div className="flex justify-center p-10">

                        <LoaderCircle
                            className="animate-spin text-blue-600"
                        />

                    </div>

                ) : error ? (

                    <p className="p-10 text-center text-red-600">

                        {error}

                    </p>

                ) : (

                    <table className="w-full text-left
                    whitespace-nowrap">

                        <thead className="bg-slate-100">

                            <tr>

                                <th className="p-4">Organization</th>

                                <th className="p-4">Domain</th>

                                <th className="p-4">Plan</th>

                                <th className="p-4">Status</th>

                                <th className="p-4">Created</th>

                                <th className="p-4">Actions</th>

                            </tr>

                        </thead>


                        <tbody>

                            {filteredOrganizations.map(org => (

                                <tr
                                    key={org._id}
                                    className="border-t
                                    border-slate-200"
                                >

                                    <td className="p-4">

                                        <div className="flex
                                        items-center gap-2">

                                            <Building2
                                                size={20}
                                                className="text-blue-600"
                                            />

                                            {org.organizationName}

                                        </div>

                                    </td>


                                    <td className="p-4">

                                        {org.domain}

                                    </td>


                                    <td className="p-4">

                                        <select

                                            value={
                                                org.subscriptionPlan ||
                                                "free"
                                            }

                                            disabled={busyId !== null}

                                            onChange={e =>
                                                handlePlanChange(
                                                    org._id,
                                                    e.target.value
                                                )
                                            }

                                            className="border
                                            rounded-lg p-2
                                            disabled:opacity-50"

                                        >

                                            <option value="free">Free</option>

                                            <option value="basic">Basic</option>

                                            <option value="pro">Pro</option>

                                            <option value="enterprise">
                                                Enterprise
                                            </option>

                                        </select>

                                    </td>


                                    <td className="p-4">

                                        <AdminStatusBadge
                                            status={org.status || "active"}
                                        />

                                    </td>


                                    <td className="p-4 text-sm">

                                        {org.createdAt
                                            ? new Date(org.createdAt)
                                                .toLocaleDateString()
                                            : "-"
                                        }

                                    </td>


                                    <td className="p-4">

                                        <div className="flex gap-2">

                                            <button

                                                onClick={() =>
                                                    handleViewDetails(org._id)
                                                }

                                                disabled={busyId !== null}

                                                title="View organization"

                                                className="p-2 rounded-lg
                                                bg-blue-100 text-blue-600
                                                disabled:opacity-50"

                                            >

                                                <Eye size={18} />

                                            </button>


                                            <button

                                                onClick={() =>
                                                    handleStatusChange(org)
                                                }

                                                disabled={busyId !== null}

                                                className={`px-3 py-2
                                                rounded-lg text-sm
                                                disabled:opacity-50

                                                ${(org.status || "active")
                                                    === "active"

                                                    ? "bg-red-100 text-red-700"

                                                    : "bg-green-100 text-green-700"
                                                }`}

                                            >

                                                {(org.status || "active")
                                                    === "active"

                                                    ? "Deactivate"

                                                    : "Activate"
                                                }

                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}


                            {filteredOrganizations.length === 0 && (

                                <tr>

                                    <td
                                        colSpan={6}
                                        className="p-10 text-center
                                        text-slate-500"
                                    >

                                        No organizations found

                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                )}

            </div>


            {/* Organization Details Modal */}

            {selectedOrganization && (

                <div className="fixed inset-0 z-50
                bg-black/50 flex items-center
                justify-center p-4">

                    <div className="bg-white rounded-xl
                    p-6 w-full max-w-lg">

                        <div className="flex justify-between
                        items-center mb-5">

                            <h2 className="text-xl font-bold">

                                Organization Details

                            </h2>

                            <button
                                onClick={() =>
                                    setSelectedOrganization(null)
                                }
                                aria-label="Close details"
                            >

                                <X />

                            </button>

                        </div>


                        <div className="space-y-3">

                            <p>

                                <strong>Name: </strong>

                                {selectedOrganization
                                    .organization.organizationName}

                            </p>

                            <p>

                                <strong>Domain: </strong>

                                {selectedOrganization
                                    .organization.domain}

                            </p>

                            <p>

                                <strong>Plan: </strong>

                                {selectedOrganization
                                    .organization.subscriptionPlan}

                            </p>

                            <p className="break-all">

                                <strong>Organization ID: </strong>

                                {selectedOrganization
                                    .organization._id}

                            </p>

                            <hr className="border-slate-200" />

                            <p>

                                Total Users:

                                {" "}

                                {selectedOrganization
                                    .statistics.totalUsers}

                            </p>

                            <p>

                                Knowledge Bases:

                                {" "}

                                {selectedOrganization
                                    .statistics.totalKnowledgeBases}

                            </p>

                            <p>

                                Documents:

                                {" "}

                                {selectedOrganization
                                    .statistics.totalDocuments}

                            </p>

                            <p>

                                Conversations:

                                {" "}

                                {selectedOrganization
                                    .statistics.totalConversations}

                            </p>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

};

export default AdminOrganizations;