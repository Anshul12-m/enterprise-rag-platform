import { useEffect, useState } from "react";

import {

    Building2,
    Users,
    Database,
    FileText,
    CheckCircle,
    XCircle,
    MessageSquare,
    UserCheck,
    UserX,
    RefreshCw,
    LoaderCircle

} from "lucide-react";

import toast from "react-hot-toast";

import AdminStatCard from
    "../../components/admin/AdminStatCard";

import {
    getPlatformOverview
} from "../../services/adminService";


const AdminDashboard = () => {

    const [overview, setOverview] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    const fetchOverview = async () => {

        try {


            setError("");

            const data = await getPlatformOverview();

            setOverview(data);

        } catch (error) {

            const message =
                error.response?.data?.message ||
                "Failed to load platform overview";

            setError(message);

            toast.error(message);

        } finally {

            setLoading(false);

        }

    };

useEffect(() => {
    const timer = setTimeout(() => {
        fetchOverview();
    }, 0);

    return () => clearTimeout(timer);
}, []);


    if (loading) {

        return (

            <div className="flex justify-center
            items-center min-h-80">

                <LoaderCircle
                    className="animate-spin text-blue-600"
                    size={35}
                />

            </div>

        );

    }


    if (error) {

        return (

            <div className="bg-white p-6 rounded-xl">

                <p className="text-red-600">
                    {error}
                </p>

                <button
                    onClick={fetchOverview}
                    className="mt-4 bg-blue-600
                    text-white px-4 py-2 rounded-lg"
                >

                    Try Again

                </button>

            </div>

        );

    }


    return (

        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-wrap
            justify-between items-center gap-4">

                <div>

                    <h1 className="text-2xl font-bold
                    text-slate-800">

                        Super Admin Dashboard

                    </h1>

                    <p className="text-slate-500 mt-1">

                        Monitor your entire enterprise AI platform

                    </p>

                </div>


                <button
                    onClick={fetchOverview}
                    className="flex items-center gap-2
                    bg-blue-600 text-white px-4 py-2
                    rounded-lg hover:bg-blue-700"
                >

                    <RefreshCw size={18} />

                    Refresh

                </button>

            </div>


            {/* Organization Statistics */}

            <h2 className="text-lg font-semibold">

                Organization Overview

            </h2>


            <div className="grid grid-cols-1
            sm:grid-cols-2 xl:grid-cols-3 gap-5">

                <AdminStatCard

                    title="Total Organizations"

                    value={overview?.totalOrganizations}

                    icon={Building2}

                    color="blue"

                />

                <AdminStatCard

                    title="Active Organizations"

                    value={overview?.activeOrganizations}

                    icon={CheckCircle}

                    color="green"

                />

                <AdminStatCard

                    title="Inactive Organizations"

                    value={overview?.inactiveOrganizations}

                    icon={XCircle}

                    color="red"

                />

            </div>


            {/* User Statistics */}

            <h2 className="text-lg font-semibold">

                User Overview

            </h2>


            <div className="grid grid-cols-1
            sm:grid-cols-2 xl:grid-cols-3 gap-5">

                <AdminStatCard

                    title="Total Users"

                    value={overview?.totalUsers}

                    icon={Users}

                    color="blue"

                />

                <AdminStatCard

                    title="Active Users"

                    value={overview?.activeUsers}

                    icon={UserCheck}

                    color="green"

                />

                <AdminStatCard

                    title="Inactive Users"

                    value={overview?.inactiveUsers}

                    icon={UserX}

                    color="red"

                />

            </div>


            {/* Document Statistics */}

            <h2 className="text-lg font-semibold">

                Knowledge and Documents

            </h2>


            <div className="grid grid-cols-1
            sm:grid-cols-2 xl:grid-cols-4 gap-5">

                <AdminStatCard

                    title="Knowledge Bases"

                    value={overview?.totalKnowledgeBases}

                    icon={Database}

                    color="purple"

                />

                <AdminStatCard

                    title="Total Documents"

                    value={overview?.totalDocuments}

                    icon={FileText}

                    color="blue"

                />

                <AdminStatCard

                    title="Completed Documents"

                    value={overview?.completedDocuments}

                    icon={CheckCircle}

                    color="green"

                />

                <AdminStatCard

                    title="Failed Documents"

                    value={overview?.failedDocuments}

                    icon={XCircle}

                    color="red"

                />

            </div>


            {/* AI Statistics */}

            <h2 className="text-lg font-semibold">

                AI Platform Overview

            </h2>


            <div className="grid grid-cols-1
            sm:grid-cols-2 gap-5">

                <AdminStatCard

                    title="Total Conversations"

                    value={overview?.totalConversations}

                    icon={MessageSquare}

                    color="purple"

                />

                <AdminStatCard

                    title="Total AI Queries"

                    value={overview?.totalQueries}

                    icon={MessageSquare}

                    color="orange"

                />

            </div>

        </div>

    );

};

export default AdminDashboard;