import { useEffect, useState } from "react";

import {

    Users,

    Building2,

    Database,

    FileText,

    CheckCircle,

    XCircle,

    Clock,

    MessageSquare,

    Zap,

    Coins,

    RefreshCw,

    LoaderCircle,

    BarChart3

} from "lucide-react";

import {

    ResponsiveContainer,

    AreaChart,

    Area,

    XAxis,

    YAxis,

    CartesianGrid,

    Tooltip

} from "recharts";

import toast from "react-hot-toast";

import StatCard from "../components/analytics/StatCard";

import UsageChart from "../components/analytics/UsageChart";

import DocumentChart from "../components/analytics/DocumentChart";

import KnowledgeBaseChart from "../components/analytics/KnowledgeBaseChart";

import {

    getOverview,

    getUsage,

    getTokenConsumption,

    getDocumentStats,

    getKnowledgeBaseUsage

} from "../services/analyticsService";


const Analytics = () => {

    const [overview, setOverview] = useState({});

    const [tokens, setTokens] = useState({});

    const [usage, setUsage] = useState([]);

    const [documentStats, setDocumentStats] = useState([]);

    const [knowledgeBaseUsage, setKnowledgeBaseUsage] = useState([]);

    const [period, setPeriod] = useState("daily");

    const [loading, setLoading] = useState(true);

    const [usageLoading, setUsageLoading] = useState(true);

    const [refreshKey, setRefreshKey] = useState(0);


    // Fetch Analytics Data

    useEffect(() => {

        let cancelled = false;


        const fetchAnalytics = async () => {

            setLoading(true);


            try {

                const [

                    overviewData,

                    tokenData,

                    documentData,

                    knowledgeBaseData

                ] = await Promise.all([

                    getOverview(),

                    getTokenConsumption(),

                    getDocumentStats(),

                    getKnowledgeBaseUsage()

                ]);


                if (cancelled) return;


                setOverview(overviewData);

                setTokens(tokenData);

                setDocumentStats(
                    documentData.statistics || []
                );

                setKnowledgeBaseUsage(
                    knowledgeBaseData.usage || []
                );

            } catch (error) {

                if (!cancelled) {

                    toast.error(

                        error.response?.data?.message ||

                        "Failed to load analytics"

                    );

                }

            } finally {

                if (!cancelled) {

                    setLoading(false);

                }

            }

        };


        fetchAnalytics();


        return () => {

            cancelled = true;

        };

    }, [refreshKey]);


    // Fetch Daily or Monthly Usage

    useEffect(() => {

        let cancelled = false;


        const fetchUsage = async () => {

            setUsageLoading(true);


            try {

                const data = await getUsage(period);

                if (!cancelled) {

                    setUsage(data.usage || []);

                }

            } catch (error) {

                if (!cancelled) {

                    setUsage([]);

                    toast.error("Failed to load usage data");

                }

            } finally {

                if (!cancelled) {

                    setUsageLoading(false);

                }

            }

        };


        fetchUsage();


        return () => {

            cancelled = true;

        };

    }, [period, refreshKey]);


    const formatNumber = (value) => {

        return Number(value || 0).toLocaleString();

    };


    if (loading) {

        return (

            <div className="flex justify-center items-center h-96">

                <LoaderCircle
                    size={40}
                    className="animate-spin text-blue-600"
                />

            </div>

        );

    }


    return (

        <div>

            {/* Header */}

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                <div>

                    <h1 className="text-2xl font-bold flex items-center gap-2">

                        <BarChart3 size={28} />

                        Analytics Dashboard

                    </h1>

                    <p className="text-slate-500 mt-2">

                        Monitor AI usage, document processing and platform performance.

                    </p>

                </div>


                <button
                    onClick={() =>
                        setRefreshKey(previous => previous + 1)
                    }
                    className="bg-blue-600 text-white px-4 py-3 rounded-lg flex items-center gap-2"
                >

                    <RefreshCw size={18} />

                    Refresh

                </button>

            </div>


            {/* Overview Cards */}

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">

                <StatCard
                    title="Total Users"
                    value={formatNumber(overview.totalUsers)}
                    icon={Users}
                />

                <StatCard
                    title="Total Organizations"
                    value={formatNumber(overview.totalOrganizations)}
                    icon={Building2}
                    color="purple"
                />

                <StatCard
                    title="Knowledge Bases"
                    value={formatNumber(overview.totalKnowledgeBases)}
                    icon={Database}
                    color="purple"
                />

                <StatCard
                    title="Total Documents"
                    value={formatNumber(overview.totalDocuments)}
                    icon={FileText}
                />

                <StatCard
                    title="Completed Documents"
                    value={formatNumber(overview.completedDocuments)}
                    icon={CheckCircle}
                    color="green"
                />

                <StatCard
                    title="Failed Documents"
                    value={formatNumber(overview.failedDocuments)}
                    icon={XCircle}
                    color="red"
                />

                <StatCard
                    title="Pending Documents"
                    value={formatNumber(overview.pendingDocuments)}
                    icon={Clock}
                    color="orange"
                />

                <StatCard
                    title="Total AI Queries"
                    value={formatNumber(overview.totalQueries)}
                    icon={MessageSquare}
                    color="green"
                />

                <StatCard
                    title="Total Conversations"
                    value={formatNumber(overview.totalConversations)}
                    icon={MessageSquare}
                />

                <StatCard
                    title="Average Response Time"
                    value={`${(
                        (overview.averageResponseTime || 0) / 1000
                    ).toFixed(2)}s`}
                    icon={Zap}
                    color="orange"
                />

                <StatCard
                    title="Total Tokens"
                    value={formatNumber(tokens.totalTokens)}
                    icon={Coins}
                    color="purple"
                />

                <StatCard
                    title="Estimated AI Cost"
                    value={
                        tokens.pricingConfigured
                            ? `$${Number(
                                tokens.estimatedCost || 0
                            ).toFixed(4)}`
                            : "Not configured"
                    }
                    icon={Coins}
                    color="green"
                />

            </div>


            {/* Token Consumption */}

            <div className="grid md:grid-cols-3 gap-4 mt-6">

                <StatCard
                    title="Input Tokens"
                    value={formatNumber(tokens.inputTokens)}
                    icon={Zap}
                />

                <StatCard
                    title="Output Tokens"
                    value={formatNumber(tokens.outputTokens)}
                    icon={Zap}
                    color="green"
                />

                <StatCard
                    title="Total Token Consumption"
                    value={formatNumber(tokens.totalTokens)}
                    icon={Coins}
                    color="purple"
                />

            </div>


            {/* Query Usage Chart */}

            <div className="mt-6">

                <UsageChart
                    data={usageLoading ? [] : usage}
                    period={period}
                    onPeriodChange={setPeriod}
                />

                {usageLoading && (

                    <p className="text-center text-slate-500">

                        Loading usage data...

                    </p>

                )}

            </div>


            {/* Document and Knowledge Base Charts */}

            <div className="grid lg:grid-cols-2 gap-5 mt-6">

                <DocumentChart data={documentStats} />

                <KnowledgeBaseChart data={knowledgeBaseUsage} />

            </div>


            {/* Token Usage Chart */}

            <div className="bg-white rounded-xl p-5 shadow-sm mt-6">

                <h2 className="text-lg font-semibold mb-5">

                    Token Consumption Trend

                </h2>

                <ResponsiveContainer width="100%" height={300}>

                    <AreaChart data={usageLoading ? [] : usage}>

                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis dataKey="date" />

                        <YAxis />

                        <Tooltip />

                        <Area
                            type="monotone"
                            dataKey="totalTokens"
                            name="Total Tokens"
                            stroke="#7c3aed"
                            fill="#ddd6fe"
                        />

                    </AreaChart>

                </ResponsiveContainer>

            </div>


            <p className="text-xs text-slate-500 mt-5">

                Usage charts use UTC dates. Token statistics are based on
                stored AI answer-generation usage.

            </p>

        </div>

    );

};


export default Analytics;