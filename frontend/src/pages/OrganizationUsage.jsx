import { useEffect, useState } from "react";

import {

    RefreshCw,
    LoaderCircle,
    BarChart3

} from "lucide-react";

import toast from "react-hot-toast";

import UsageProgressBar from
    "../components/admin/UsageProgressBar";

import {

    getMyOrganizationUsage

} from "../services/usageService";


const OrganizationUsage = () => {

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    const fetchUsage = async () => {

        try {


            setError("");

            const response =
                await getMyOrganizationUsage();

            setData(response);

        } catch (error) {

            const message =
                error.response?.data?.message ||
                "Failed to fetch usage";

            setError(message);

            toast.error(message);

        } finally {

            setLoading(false);

        }

    };


   useEffect(() => {
    const timer = setTimeout(() => {
        fetchUsage();
    }, 0);

    return () => clearTimeout(timer);
}, []);


    return (

        <div className="space-y-6">

            <div className="flex flex-wrap
            justify-between items-center gap-4">

                <div>

                    <h1 className="flex items-center
                    gap-2 text-2xl font-bold">

                        <BarChart3 />

                        Organization Usage

                    </h1>


                    <p className="text-slate-500 mt-1">

                        Monitor your subscription and resource usage

                    </p>

                </div>


                <button

                    onClick={fetchUsage}

                    disabled={loading}

                    className="flex items-center gap-2
                    bg-blue-600 text-white px-4 py-2
                    rounded-lg disabled:opacity-50"

                >

                    <RefreshCw size={18} />

                    Refresh

                </button>

            </div>


            {loading ? (

                <div className="flex justify-center p-10">

                    <LoaderCircle

                        className="animate-spin text-blue-600"

                        size={35}

                    />

                </div>

            ) : error ? (

                <p className="bg-red-50 text-red-600
                p-4 rounded-lg">

                    {error}

                </p>

            ) : data && (

                <>

                    <div className="bg-white border
                    border-slate-200 rounded-xl p-6">

                        <p className="text-slate-500">

                            Current Subscription

                        </p>


                        <h2 className="text-3xl font-bold
                        capitalize text-blue-600 mt-2">

                            {data.subscriptionPlan}

                        </h2>


                        <p className="text-sm
                        text-slate-500 mt-3">

                            Contact your platform administrator
                            to change your subscription or limits.

                        </p>

                    </div>


                    <div className="grid grid-cols-1
                    md:grid-cols-2 gap-5">

                        <UsageProgressBar

                            title="Daily AI Queries"

                            used={data.usage.dailyQueries}

                            limit={data.limits.dailyQueries}

                        />


                        <UsageProgressBar

                            title="Monthly AI Tokens"

                            used={data.usage.monthlyTokens}

                            limit={data.limits.monthlyTokens}

                        />


                        <UsageProgressBar

                            title="Documents"

                            used={data.usage.totalDocuments}

                            limit={data.limits.maxDocuments}

                        />


                        <UsageProgressBar

                            title="Knowledge Bases"

                            used={data.usage.totalKnowledgeBases}

                            limit={data.limits.maxKnowledgeBases}

                        />

                    </div>


                    <div className="bg-blue-50
                    text-blue-700 p-4 rounded-lg text-sm">

                        Daily query usage resets at the beginning
                        of each UTC day. Monthly token usage
                        follows the UTC calendar month.

                    </div>

                </>

            )}

        </div>

    );

};

export default OrganizationUsage;