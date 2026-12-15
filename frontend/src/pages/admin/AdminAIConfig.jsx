import { useEffect, useState } from "react";

import {

    Settings,
    BrainCircuit,
    Save,
    RotateCcw,
    RefreshCw,
    LoaderCircle,
    Building2

} from "lucide-react";

import toast from "react-hot-toast";

import UsageProgressBar from
    "../../components/admin/UsageProgressBar";

import {

    getAllOrganizations,
    getOrganizationConfig,
    updateAIConfig,
    updateUsageLimits,
    resetUsageLimits,
    getOrganizationUsage

} from "../../services/adminService";


const AdminAIConfig = () => {

    const [organizations, setOrganizations] = useState([]);

    const [selectedId, setSelectedId] = useState("");

    const [config, setConfig] = useState(null);

    const [usage, setUsage] = useState(null);

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");


    const [aiForm, setAiForm] = useState({

        chatModel: "gemini-2.5-flash",

        temperature: 0.1,

        maxOutputTokens: 2048

    });


    const [limitsForm, setLimitsForm] = useState({

        dailyQueries: 50,

        monthlyTokens: 100000,

        maxDocuments: 20,

        maxKnowledgeBases: 3

    });


    // Load Organizations

    useEffect(() => {

        const fetchOrganizations = async () => {

            try {

                const data = await getAllOrganizations();

                const list = data.organizations || [];

                setOrganizations(list);


                if (list.length > 0) {

                    setSelectedId(list[0]._id);

                }

            } catch (error) {

                setError("Failed to load organizations");

                toast.error(
                    error.response?.data?.message ||
                    "Failed to load organizations"
                );

            } finally {

                setLoading(false);

            }

        };


        fetchOrganizations();

    }, []);


    // Load Selected Organization Configuration

    const fetchConfig = async (id) => {

        if (!id) return;

        try {


            setError("");

            setConfig(null);

            setUsage(null);


            const [configData, usageData] =
                await Promise.all([

                    getOrganizationConfig(id),

                    getOrganizationUsage(id)

                ]);


            setConfig(configData);

            setUsage(usageData);


            setAiForm({

                chatModel: configData.ai.chatModel,

                temperature: configData.ai.temperature,

                maxOutputTokens: configData.ai.maxOutputTokens

            });


            setLimitsForm({

                dailyQueries: configData.limits.dailyQueries,

                monthlyTokens: configData.limits.monthlyTokens,

                maxDocuments: configData.limits.maxDocuments,

                maxKnowledgeBases:
                    configData.limits.maxKnowledgeBases

            });

        } catch (error) {

            const message =
                error.response?.data?.message ||
                "Failed to load configuration";

            setError(message);

            toast.error(message);

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {
    if (!selectedId) return;

    const timer = setTimeout(() => {
        fetchConfig(selectedId);
    }, 0);

    return () => clearTimeout(timer);
}, [selectedId]);


    // AI Form Change

    const handleAIChange = (event) => {

        const { name, value } = event.target;

        setAiForm(previous => ({

            ...previous,

            [name]: value

        }));

    };


    // Limits Form Change

    const handleLimitsChange = (event) => {

        const { name, value } = event.target;

        setLimitsForm(previous => ({

            ...previous,

            [name]: value

        }));

    };


    // Save AI Configuration

    const handleSaveAI = async (event) => {

        event.preventDefault();

        try {

            setSaving(true);


            await updateAIConfig(selectedId, {

                chatModel: aiForm.chatModel,

                temperature: Number(aiForm.temperature),

                maxOutputTokens: Number(
                    aiForm.maxOutputTokens
                )

            });


            toast.success("AI configuration updated");

            await fetchConfig(selectedId);

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Failed to update AI configuration"

            );

        } finally {

            setSaving(false);

        }

    };


    // Save Usage Limits

    const handleSaveLimits = async (event) => {

        event.preventDefault();

        try {

            setSaving(true);


            await updateUsageLimits(selectedId, {

                dailyQueries: Number(
                    limitsForm.dailyQueries
                ),

                monthlyTokens: Number(
                    limitsForm.monthlyTokens
                ),

                maxDocuments: Number(
                    limitsForm.maxDocuments
                ),

                maxKnowledgeBases: Number(
                    limitsForm.maxKnowledgeBases
                )

            });


            toast.success("Usage limits updated");

            await fetchConfig(selectedId);

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Failed to update usage limits"

            );

        } finally {

            setSaving(false);

        }

    };


    // Reset Limits

    const handleResetLimits = async () => {

        const confirmed = window.confirm(

            "Restore default subscription limits?"

        );


        if (!confirmed) return;


        try {

            setSaving(true);

            await resetUsageLimits(selectedId);

            toast.success("Default limits restored");

            await fetchConfig(selectedId);

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Failed to reset limits"

            );

        } finally {

            setSaving(false);

        }

    };


    const inputClass = "w-full border border-slate-300 " +
        "rounded-lg px-3 py-3 outline-none " +
        "focus:border-blue-600";


    return (

        <div className="space-y-6">

            {/* Page Header */}

            <div className="flex flex-wrap
            justify-between items-center gap-4">

                <div>

                    <h1 className="text-2xl font-bold">

                        AI Configuration & Usage Limits

                    </h1>

                    <p className="text-slate-500 mt-1">

                        Manage AI models and organization resources

                    </p>

                </div>


                <button

                    onClick={() => fetchConfig(selectedId)}

                    disabled={loading || saving || !selectedId}

                    className="flex items-center gap-2
                    bg-blue-600 text-white px-4 py-2
                    rounded-lg disabled:opacity-50"

                >

                    <RefreshCw size={18} />

                    Refresh

                </button>

            </div>


            {/* Organization Selection */}

            <div className="bg-white border
            border-slate-200 rounded-xl p-5">

                <label className="flex items-center
                gap-2 font-semibold mb-3">

                    <Building2 size={20} />

                    Select Organization

                </label>


                <select

                    value={selectedId}

                    disabled={loading || saving}

                    onChange={event => {

                        setConfig(null);

                        setUsage(null);

                        setSelectedId(event.target.value);

                    }}

                    className={inputClass}

                >

                    <option value="">

                        Select an organization

                    </option>


                    {organizations.map(org => (

                        <option

                            key={org._id}

                            value={org._id}

                        >

                            {org.organizationName}

                            {" - "}

                            {org.subscriptionPlan}

                        </option>

                    ))}

                </select>


                {config && (

                    <p className="mt-3 text-sm text-slate-500">

                        Current Plan:

                        <span className="ml-2 bg-purple-100
                        text-purple-700 px-3 py-1
                        rounded-full capitalize">

                            {config.subscriptionPlan}

                        </span>

                    </p>

                )}

            </div>


            {loading ? (

                <div className="flex justify-center p-10">

                    <LoaderCircle

                        size={35}

                        className="animate-spin text-blue-600"

                    />

                </div>

            ) : error ? (

                <p className="bg-red-50 text-red-600
                p-4 rounded-lg">

                    {error}

                </p>

            ) : !config ? (

                <p className="bg-white p-6 rounded-xl
                text-slate-500">

                    Select an organization to view its settings.

                </p>

            ) : (

                <>

                    {/* AI Configuration */}

                    <form

                        onSubmit={handleSaveAI}

                        className="bg-white border
                        border-slate-200 rounded-xl p-6
                        space-y-5"

                    >

                        <h2 className="flex items-center
                        gap-2 text-lg font-bold">

                            <BrainCircuit
                                className="text-blue-600"
                            />

                            AI Model Configuration

                        </h2>


                        <div>

                            <label className="block
                            font-medium mb-2">

                                Chat Model

                            </label>


                            <select

                                name="chatModel"

                                value={aiForm.chatModel}

                                onChange={handleAIChange}

                                className={inputClass}

                                required

                            >

                                <option value="gemini-2.5-flash">

                                    Gemini 2.5 Flash

                                </option>


                                <option value="gemini-2.5-flash-lite">

                                    Gemini 2.5 Flash Lite

                                </option>

                            </select>

                        </div>


                        <div className="grid grid-cols-1
                        md:grid-cols-2 gap-5">

                            <div>

                                <label className="block
                                font-medium mb-2">

                                    Temperature

                                </label>


                                <input

                                    type="number"

                                    name="temperature"

                                    min="0"

                                    max="1"

                                    step="0.1"

                                    value={aiForm.temperature}

                                    onChange={handleAIChange}

                                    className={inputClass}

                                    required

                                />


                                <p className="text-xs
                                text-slate-500 mt-2">

                                    Lower values produce more
                                    consistent responses.

                                </p>

                            </div>


                            <div>

                                <label className="block
                                font-medium mb-2">

                                    Maximum Output Tokens

                                </label>


                                <input

                                    type="number"

                                    name="maxOutputTokens"

                                    min="256"

                                    max="8192"

                                    value={aiForm.maxOutputTokens}

                                    onChange={handleAIChange}

                                    className={inputClass}

                                    required

                                />

                            </div>

                        </div>


                        <button

                            type="submit"

                            disabled={saving}

                            className="flex items-center gap-2
                            bg-blue-600 text-white px-5 py-3
                            rounded-lg disabled:opacity-50"

                        >

                            <Save size={18} />

                            {saving
                                ? "Saving..."
                                : "Save AI Configuration"
                            }

                        </button>

                    </form>


                    {/* Usage Limits */}

                    <form

                        onSubmit={handleSaveLimits}

                        className="bg-white border
                        border-slate-200 rounded-xl p-6
                        space-y-5"

                    >

                        <h2 className="flex items-center
                        gap-2 text-lg font-bold">

                            <Settings
                                className="text-blue-600"
                            />

                            Custom Usage Limits

                        </h2>


                        <div className="grid grid-cols-1
                        md:grid-cols-2 gap-5">

                            <div>

                                <label className="block
                                font-medium mb-2">

                                    Daily Query Limit

                                </label>


                                <input

                                    type="number"

                                    name="dailyQueries"

                                    min="0"

                                    max="100000"

                                    value={limitsForm.dailyQueries}

                                    onChange={handleLimitsChange}

                                    className={inputClass}

                                    required

                                />

                            </div>


                            <div>

                                <label className="block
                                font-medium mb-2">

                                    Monthly Token Limit

                                </label>


                                <input

                                    type="number"

                                    name="monthlyTokens"

                                    min="0"

                                    max="1000000000"

                                    value={limitsForm.monthlyTokens}

                                    onChange={handleLimitsChange}

                                    className={inputClass}

                                    required

                                />

                            </div>


                            <div>

                                <label className="block
                                font-medium mb-2">

                                    Maximum Documents

                                </label>


                                <input

                                    type="number"

                                    name="maxDocuments"

                                    min="0"

                                    max="100000"

                                    value={limitsForm.maxDocuments}

                                    onChange={handleLimitsChange}

                                    className={inputClass}

                                    required

                                />

                            </div>


                            <div>

                                <label className="block
                                font-medium mb-2">

                                    Maximum Knowledge Bases

                                </label>


                                <input

                                    type="number"

                                    name="maxKnowledgeBases"

                                    min="0"

                                    max="10000"

                                    value={
                                        limitsForm.maxKnowledgeBases
                                    }

                                    onChange={handleLimitsChange}

                                    className={inputClass}

                                    required

                                />

                            </div>

                        </div>


                        <div className="flex flex-wrap gap-3">

                            <button

                                type="submit"

                                disabled={saving}

                                className="flex items-center
                                gap-2 bg-blue-600 text-white
                                px-5 py-3 rounded-lg
                                disabled:opacity-50"

                            >

                                <Save size={18} />

                                Save Usage Limits

                            </button>


                            <button

                                type="button"

                                disabled={saving}

                                onClick={handleResetLimits}

                                className="flex items-center
                                gap-2 bg-slate-200
                                text-slate-700 px-5 py-3
                                rounded-lg disabled:opacity-50"

                            >

                                <RotateCcw size={18} />

                                Reset Default Limits

                            </button>

                        </div>

                    </form>


                    {/* Usage Monitoring */}

                    {usage && (

                        <div className="space-y-4">

                            <h2 className="text-lg font-bold">

                                Organization Usage Monitoring

                            </h2>


                            <div className="grid grid-cols-1
                            md:grid-cols-2 gap-5">

                                <UsageProgressBar

                                    title="Daily AI Queries"

                                    used={usage.usage.dailyQueries}

                                    limit={usage.limits.dailyQueries}

                                />


                                <UsageProgressBar

                                    title="Monthly AI Tokens"

                                    used={usage.usage.monthlyTokens}

                                    limit={usage.limits.monthlyTokens}

                                />


                                <UsageProgressBar

                                    title="Document Storage Count"

                                    used={usage.usage.totalDocuments}

                                    limit={usage.limits.maxDocuments}

                                />


                                <UsageProgressBar

                                    title="Knowledge Bases"

                                    used={
                                        usage.usage.totalKnowledgeBases
                                    }

                                    limit={
                                        usage.limits.maxKnowledgeBases
                                    }

                                />

                            </div>


                            <p className="text-sm text-slate-500">

                                Daily and monthly usage periods
                                are calculated in UTC.

                            </p>

                        </div>

                    )}

                </>

            )}

        </div>

    );

};

export default AdminAIConfig;