import {
    useEffect,
    useState
} from "react";

import {

    RefreshCw,
    Search,
    ShieldCheck,
    LoaderCircle,
    RotateCcw

} from "lucide-react";

import toast from "react-hot-toast";

import useAuthStore from "../../store/authStore";

import Pagination from
    "../../components/admin/Pagination";

import {
    getAuditLogs
} from "../../services/auditLogService";

import {
    getAllOrganizations
} from "../../services/adminService";


const initialFilters = {

    organizationId: "",

    action: "",

    status: "",

    startDate: "",

    endDate: ""

};


const AdminAuditLogs = () => {

    const user = useAuthStore(state => state.user);

    const isSuperAdmin = user?.role === "super_admin";


    const [organizations, setOrganizations] = useState([]);

    const [logs, setLogs] = useState([]);

    const [filters, setFilters] = useState(initialFilters);

    const [appliedFilters, setAppliedFilters] =
        useState(initialFilters);

    const [page, setPage] = useState(1);

    const [totalPages, setTotalPages] = useState(1);

    const [total, setTotal] = useState(0);

    const [loading, setLoading] = useState(true);

    const [refreshKey, setRefreshKey] = useState(0);

    const [error, setError] = useState("");


    const actions = [

        "LOGIN_SUCCESS",

        "LOGIN_FAILED",

        "ORGANIZATION_STATUS_UPDATED",

        "SUBSCRIPTION_UPDATED",

        "USER_STATUS_UPDATED",

        "KNOWLEDGE_BASE_CREATED",

        "DOCUMENT_UPLOAD_REQUEST",

        "DOCUMENT_REPROCESS_REQUEST",

        "AI_QUERY",

        "DOCUMENT_SEARCH",

        "AI_CONFIG_UPDATED",

        "USAGE_LIMITS_UPDATED",

        "USAGE_LIMITS_RESET",

        "DOCUMENT_JOB_RETRIED"

    ];


    // Fetch Organizations For Super Admin

    useEffect(() => {

        if (!isSuperAdmin) return;

        let cancelled = false;


        const fetchOrganizations = async () => {

            try {

                const data = await getAllOrganizations();

                if (!cancelled) {

                    setOrganizations(
                        data.organizations || []
                    );

                }

            } catch (error) {

                if (!cancelled) {

                    toast.error(
                        "Failed to load organizations"
                    );

                }

            }

        };


        fetchOrganizations();


        return () => {

            cancelled = true;

        };

    }, [isSuperAdmin]);


    // Fetch Audit Logs

    useEffect(() => {

        let cancelled = false;


        const fetchLogs = async () => {

            try {

                setLoading(true);

                setError("");


                const data = await getAuditLogs({

                    ...appliedFilters,

                    page,

                    limit: 20

                });


                if (cancelled) return;


                setLogs(data.logs || []);

                setTotal(data.total || 0);


                const pages = Math.max(
                    1,
                    data.totalPages || 1
                );

                setTotalPages(pages);


                if (page > pages) {

                    setPage(pages);

                }

            } catch (error) {

                if (!cancelled) {

                    setLogs([]);

                    setError(

                        error.response?.data?.message ||

                        "Failed to fetch audit logs"

                    );

                }

            } finally {

                if (!cancelled) {

                    setLoading(false);

                }

            }

        };


        fetchLogs();


        return () => {

            cancelled = true;

        };

    }, [

        appliedFilters,
        page,
        refreshKey

    ]);


    // Handle Filter Change

    const handleChange = (event) => {

        const { name, value } = event.target;


        setFilters(previous => ({

            ...previous,

            [name]: value

        }));

    };


    // Apply Filters

    const handleSearch = (event) => {

        event.preventDefault();


        if (

            filters.startDate &&

            filters.endDate &&

            filters.startDate > filters.endDate

        ) {

            toast.error(
                "Start date cannot be after end date"
            );

            return;

        }


        setPage(1);

        setAppliedFilters({ ...filters });

    };


    // Reset Filters

    const handleReset = () => {

        setFilters({ ...initialFilters });

        setAppliedFilters({ ...initialFilters });

        setPage(1);

    };


    const inputClass = "w-full border border-slate-300 " +
        "rounded-lg px-3 py-2 outline-none " +
        "focus:border-blue-600";


    return (

        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-wrap
            justify-between items-center gap-4">

                <div>

                    <h1 className="flex items-center
                    gap-2 text-2xl font-bold">

                        <ShieldCheck />

                        Audit Logs

                    </h1>

                    <p className="text-slate-500 mt-1">

                        Monitor security and application activities

                    </p>

                </div>


                <button

                    disabled={loading}

                    onClick={() =>
                        setRefreshKey(previous => previous + 1)
                    }

                    className="flex items-center gap-2
                    bg-blue-600 text-white px-4 py-2
                    rounded-lg disabled:opacity-50"

                >

                    <RefreshCw size={18} />

                    Refresh

                </button>

            </div>


            {/* Filters */}

            <form

                onSubmit={handleSearch}

                className="bg-white border
                border-slate-200 rounded-xl p-5
                space-y-4"

            >

                <div className="grid grid-cols-1
                md:grid-cols-2 xl:grid-cols-3 gap-4">

                    {isSuperAdmin && (

                        <div>

                            <label className="block
                            text-sm font-medium mb-2">

                                Organization

                            </label>

                            <select

                                name="organizationId"

                                value={filters.organizationId}

                                onChange={handleChange}

                                className={inputClass}

                            >

                                <option value="">

                                    All Organizations

                                </option>


                                {organizations.map(org => (

                                    <option

                                        key={org._id}

                                        value={org._id}

                                    >

                                        {org.organizationName}

                                    </option>

                                ))}

                            </select>

                        </div>

                    )}


                    <div>

                        <label className="block
                        text-sm font-medium mb-2">

                            Action

                        </label>

                        <select

                            name="action"

                            value={filters.action}

                            onChange={handleChange}

                            className={inputClass}

                        >

                            <option value="">

                                All Actions

                            </option>


                            {actions.map(action => (

                                <option

                                    key={action}

                                    value={action}

                                >

                                    {action.replaceAll("_", " ")}

                                </option>

                            ))}

                        </select>

                    </div>


                    <div>

                        <label className="block
                        text-sm font-medium mb-2">

                            Status

                        </label>

                        <select

                            name="status"

                            value={filters.status}

                            onChange={handleChange}

                            className={inputClass}

                        >

                            <option value="">All Status</option>

                            <option value="success">Success</option>

                            <option value="failed">Failed</option>

                        </select>

                    </div>


                    <div>

                        <label className="block
                        text-sm font-medium mb-2">

                            Start Date

                        </label>

                        <input

                            type="date"

                            name="startDate"

                            value={filters.startDate}

                            onChange={handleChange}

                            className={inputClass}

                        />

                    </div>


                    <div>

                        <label className="block
                        text-sm font-medium mb-2">

                            End Date

                        </label>

                        <input

                            type="date"

                            name="endDate"

                            value={filters.endDate}

                            onChange={handleChange}

                            className={inputClass}

                        />

                    </div>

                </div>


                <div className="flex gap-3">

                    <button

                        type="submit"

                        disabled={loading}

                        className="flex items-center gap-2
                        bg-blue-600 text-white px-4 py-2
                        rounded-lg disabled:opacity-50"

                    >

                        <Search size={18} />

                        Apply Filters

                    </button>


                    <button

                        type="button"

                        onClick={handleReset}

                        disabled={loading}

                        className="flex items-center gap-2
                        bg-slate-200 px-4 py-2
                        rounded-lg disabled:opacity-50"

                    >

                        <RotateCcw size={18} />

                        Reset

                    </button>

                </div>

            </form>


            <p className="text-sm text-slate-500">

                Total Audit Records: {total}

            </p>


            {error && (

                <p className="bg-red-50 text-red-600
                p-4 rounded-lg">

                    {error}

                </p>

            )}


            {/* Audit Logs Table */}

            <div className="bg-white rounded-xl
            border border-slate-200 overflow-x-auto">

                {loading ? (

                    <div className="flex justify-center p-10">

                        <LoaderCircle

                            size={30}

                            className="animate-spin text-blue-600"

                        />

                    </div>

                ) : (

                    <table className="w-full text-left
                    whitespace-nowrap">

                        <thead className="bg-slate-100">

                            <tr>

                                <th className="p-4">User</th>

                                <th className="p-4">Organization</th>

                                <th className="p-4">Action</th>

                                <th className="p-4">Resource</th>

                                <th className="p-4">Method</th>

                                <th className="p-4">Status</th>

                                <th className="p-4">IP Address</th>

                                <th className="p-4">Timestamp</th>

                            </tr>

                        </thead>


                        <tbody>

                            {logs.map(log => (

                                <tr

                                    key={log._id}

                                    className="border-t
                                    border-slate-200 text-sm"

                                >

                                    <td className="p-4">

                                        <p className="font-medium">

                                            {log.userId?.name
                                                || "Unknown"
                                            }

                                        </p>

                                        <p className="text-xs
                                        text-slate-500 capitalize">

                                            {log.userId?.role
                                                ?.replaceAll("_", " ")
                                            }

                                        </p>

                                    </td>


                                    <td className="p-4">

                                        {log.organizationId
                                            ?.organizationName
                                            || "Platform"
                                        }

                                    </td>


                                    <td className="p-4">

                                        {log.action?.replaceAll("_", " ")}

                                    </td>


                                    <td className="p-4">

                                        {log.resource}

                                    </td>


                                    <td className="p-4">

                                        <span className="bg-slate-100
                                        px-2 py-1 rounded">

                                            {log.method || "-"}

                                        </span>

                                    </td>


                                    <td className="p-4">

                                        <span className={`px-3 py-1
                                        rounded-full text-xs
                                        font-semibold capitalize

                                        ${log.status === "success"

                                            ? "bg-green-100 text-green-700"

                                            : "bg-red-100 text-red-700"

                                        }`}>

                                            {log.status}

                                        </span>

                                    </td>


                                    <td className="p-4">

                                        {log.ipAddress || "-"}

                                    </td>


                                    <td className="p-4">

                                        {log.timestamp

                                            ? new Date(log.timestamp)
                                                .toLocaleString()

                                            : "-"

                                        }

                                    </td>

                                </tr>

                            ))}


                            {logs.length === 0 && (

                                <tr>

                                    <td

                                        colSpan={8}

                                        className="p-10 text-center
                                        text-slate-500"

                                    >

                                        No audit logs found

                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                )}

            </div>


            <Pagination

                page={page}

                totalPages={totalPages}

                onPageChange={setPage}

                disabled={loading}

            />


            <p className="text-xs text-slate-500">

                Date filters use UTC dates. Timestamps are
                displayed in your local timezone.

            </p>

        </div>

    );

};

export default AdminAuditLogs;