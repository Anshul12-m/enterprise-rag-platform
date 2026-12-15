import {
    useEffect,
    useState
} from "react";

import {

    Clock,
    Activity,
    CheckCircle,
    XCircle,
    Timer,
    PauseCircle,
    RefreshCw,
    Eye,
    RotateCcw,
    X,
    LoaderCircle

} from "lucide-react";

import toast from "react-hot-toast";

import AdminStatCard from
    "../../components/admin/AdminStatCard";

import JobStatusBadge from
    "../../components/admin/JobStatusBadge";

import Pagination from
    "../../components/admin/Pagination";

import {

    getJobOverview,
    getJobs,
    getJobDetails,
    retryJob

} from "../../services/jobService";


const AdminJobs = () => {

    const [statistics, setStatistics] = useState({});

    const [jobs, setJobs] = useState([]);

    const [status, setStatus] = useState("waiting");

    const [page, setPage] = useState(1);

    const [totalPages, setTotalPages] = useState(1);

    const [total, setTotal] = useState(0);

    const [loading, setLoading] = useState(true);

    const [busyId, setBusyId] = useState(null);

    const [selectedJob, setSelectedJob] = useState(null);

    const [autoRefresh, setAutoRefresh] = useState(true);

    const [refreshKey, setRefreshKey] = useState(0);

    const [error, setError] = useState("");


    // Fetch Jobs and Statistics

    useEffect(() => {

        let cancelled = false;

        let fetching = false;


        const fetchData = async (showLoader = false) => {

            if (fetching) return;

            fetching = true;


            try {

                if (showLoader) {

                    setLoading(true);

                }


                const [overviewData, jobsData] =
                    await Promise.all([

                        getJobOverview(),

                        getJobs(status, page, 20)

                    ]);


                if (cancelled) return;


                setStatistics(
                    overviewData.statistics || {}
                );

                setJobs(jobsData.jobs || []);

                setTotal(jobsData.total || 0);

                const pages = Math.max(
                    1,
                    jobsData.totalPages || 1
                );

                setTotalPages(pages);

                if (page > pages) {

                    setPage(pages);

                }

                setError("");

            } catch (error) {

                if (!cancelled) {

                    setError(

                        error.response?.data?.message ||

                        "Failed to fetch jobs"

                    );

                }

            } finally {

                fetching = false;

                if (!cancelled) {

                    setLoading(false);

                }

            }

        };


        fetchData(true);


        let interval;


        if (autoRefresh && !busyId && !selectedJob) {

            interval = setInterval(() => {

                fetchData(false);

            }, 5000);

        }


        return () => {

            cancelled = true;

            clearInterval(interval);

        };

    }, [

        status,
        page,
        autoRefresh,
        refreshKey,
        busyId,
        selectedJob

    ]);


    // View Job Details

    const handleViewJob = async (jobId) => {

        try {

            setBusyId(jobId);

            const data = await getJobDetails(jobId);

            setSelectedJob(data);

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Failed to fetch job details"

            );

        } finally {

            setBusyId(null);

        }

    };


    // Retry Failed Job

    const handleRetry = async (jobId) => {

        const confirmed = window.confirm(

            "Do you want to retry this failed job?"

        );


        if (!confirmed) return;


        try {

            setBusyId(jobId);

            const data = await retryJob(jobId);

            toast.success(

                data.message || "Job queued successfully"

            );

            setSelectedJob(null);

            setRefreshKey(previous => previous + 1);

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Failed to retry job"

            );

        } finally {

            setBusyId(null);

        }

    };


    const formatDate = (date) => {

        return date

            ? new Date(date).toLocaleString()

            : "-";

    };


    const formatDuration = (milliseconds) => {

        return milliseconds == null

            ? "-"

            : `${(milliseconds / 1000).toFixed(2)} sec`;

    };


    return (

        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-wrap
            justify-between items-center gap-4">

                <div>

                    <h1 className="text-2xl font-bold">

                        Job Monitoring

                    </h1>

                    <p className="text-slate-500 mt-1">

                        Monitor background document processing

                    </p>

                </div>


                <div className="flex items-center gap-4">

                    <label className="flex items-center
                    gap-2 text-sm">

                        <input

                            type="checkbox"

                            checked={autoRefresh}

                            onChange={event =>
                                setAutoRefresh(
                                    event.target.checked
                                )
                            }

                        />

                        Auto Refresh

                    </label>


                    <button

                        disabled={loading || busyId !== null}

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

            </div>


            {/* Queue Statistics */}

            <div className="grid grid-cols-1
            sm:grid-cols-2 xl:grid-cols-3 gap-5">

                <AdminStatCard

                    title="Waiting Jobs"

                    value={statistics.waiting}

                    icon={Clock}

                    color="yellow"

                />

                <AdminStatCard

                    title="Active Jobs"

                    value={statistics.active}

                    icon={Activity}

                    color="blue"

                />

                <AdminStatCard

                    title="Completed Jobs"

                    value={statistics.completed}

                    icon={CheckCircle}

                    color="green"

                />

                <AdminStatCard

                    title="Failed Jobs"

                    value={statistics.failed}

                    icon={XCircle}

                    color="red"

                />

                <AdminStatCard

                    title="Delayed Jobs"

                    value={statistics.delayed}

                    icon={Timer}

                    color="orange"

                />

                <AdminStatCard

                    title="Paused Jobs"

                    value={statistics.paused}

                    icon={PauseCircle}

                    color="purple"

                />

            </div>


            {/* Job Filter */}

            <div className="bg-white p-4 rounded-xl
            border border-slate-200 flex flex-wrap
            justify-between items-center gap-4">

                <select

                    value={status}

                    disabled={busyId !== null}

                    onChange={event => {

                        setStatus(event.target.value);

                        setPage(1);

                    }}

                    className="border border-slate-300
                    rounded-lg px-4 py-2"

                >

                    <option value="waiting">Waiting Jobs</option>

                    <option value="active">Active Jobs</option>

                    <option value="completed">Completed Jobs</option>

                    <option value="failed">Failed Jobs</option>

                    <option value="delayed">Delayed Jobs</option>

                    <option value="paused">Paused Jobs</option>

                </select>


                <p className="text-sm text-slate-500">

                    Total Records: {total}

                </p>

            </div>


            {/* Error */}

            {error && (

                <p className="bg-red-50 text-red-600
                p-4 rounded-lg">

                    {error}

                </p>

            )}


            {/* Jobs Table */}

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

                                <th className="p-4">Job ID</th>

                                <th className="p-4">Job Name</th>

                                <th className="p-4">Status</th>

                                <th className="p-4">Attempts</th>

                                <th className="p-4">Duration</th>

                                <th className="p-4">Created At</th>

                                <th className="p-4">Actions</th>

                            </tr>

                        </thead>


                        <tbody>

                            {jobs.map(job => (

                                <tr

                                    key={job.jobId}

                                    className="border-t
                                    border-slate-200"

                                >

                                    <td className="p-4">

                                        #{job.jobId}

                                    </td>

                                    <td className="p-4">

                                        {job.name}

                                    </td>

                                    <td className="p-4">

                                        <JobStatusBadge
                                            status={job.status}
                                        />

                                    </td>

                                    <td className="p-4">

                                        {job.attemptsMade}

                                        {" / "}

                                        {job.maxAttempts}

                                    </td>

                                    <td className="p-4">

                                        {formatDuration(
                                            job.processingTime
                                        )}

                                    </td>

                                    <td className="p-4 text-sm">

                                        {formatDate(job.createdAt)}

                                    </td>

                                    <td className="p-4">

                                        <div className="flex gap-2">

                                            <button

                                                disabled={busyId !== null}

                                                onClick={() =>
                                                    handleViewJob(job.jobId)
                                                }

                                                title="View job details"

                                                className="bg-blue-100
                                                text-blue-600 p-2
                                                rounded-lg
                                                disabled:opacity-50"

                                            >

                                                <Eye size={18} />

                                            </button>


                                            {job.status === "failed" && (

                                                <button

                                                    disabled={busyId !== null}

                                                    onClick={() =>
                                                        handleRetry(job.jobId)
                                                    }

                                                    className="flex items-center
                                                    gap-2 bg-orange-100
                                                    text-orange-700 px-3 py-2
                                                    rounded-lg
                                                    disabled:opacity-50"

                                                >

                                                    <RotateCcw size={16} />

                                                    Retry

                                                </button>

                                            )}

                                        </div>

                                    </td>

                                </tr>

                            ))}


                            {jobs.length === 0 && (

                                <tr>

                                    <td

                                        colSpan={7}

                                        className="p-10 text-center
                                        text-slate-500"

                                    >

                                        No jobs found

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

                disabled={loading || busyId !== null}

            />


            {/* Job Details Modal */}

            {selectedJob && (

                <div className="fixed inset-0 z-50
                bg-black/50 flex items-center
                justify-center p-4">

                    <div className="bg-white rounded-xl
                    p-6 w-full max-w-lg
                    max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between
                        items-center mb-5">

                            <h2 className="text-xl font-bold">

                                Job Details

                            </h2>

                            <button

                                aria-label="Close details"

                                onClick={() =>
                                    setSelectedJob(null)
                                }

                            >

                                <X />

                            </button>

                        </div>


                        <div className="space-y-3 text-sm">

                            <p>

                                <strong>Job ID: </strong>

                                {selectedJob.job.jobId}

                            </p>

                            <p>

                                <strong>Job Name: </strong>

                                {selectedJob.job.name}

                            </p>

                            <div>

                                <strong>Status: </strong>

                                <JobStatusBadge

                                    status={selectedJob.job.status}

                                />

                            </div>

                            <p>

                                <strong>Document: </strong>

                                {selectedJob.document?.originalName
                                    || "Document unavailable"
                                }

                            </p>

                            <p>

                                <strong>Organization: </strong>

                                {selectedJob.document
                                    ?.organizationId
                                    ?.organizationName || "-"
                                }

                            </p>

                            <p>

                                <strong>Document Status: </strong>

                                {selectedJob.document
                                    ?.processingStatus || "-"
                                }

                            </p>

                            <p>

                                <strong>Attempts: </strong>

                                {selectedJob.job.attemptsMade}

                                {" / "}

                                {selectedJob.job.maxAttempts}

                            </p>

                            <p>

                                <strong>Created: </strong>

                                {formatDate(
                                    selectedJob.job.createdAt
                                )}

                            </p>

                            <p>

                                <strong>Started: </strong>

                                {formatDate(
                                    selectedJob.job.processedAt
                                )}

                            </p>

                            <p>

                                <strong>Finished: </strong>

                                {formatDate(
                                    selectedJob.job.finishedAt
                                )}

                            </p>

                            <p>

                                <strong>Duration: </strong>

                                {formatDuration(
                                    selectedJob.job.processingTime
                                )}

                            </p>


                            {selectedJob.job.failureMessage && (

                                <div className="bg-red-50
                                text-red-700 p-3 rounded-lg">

                                    {selectedJob.job.failureMessage}

                                </div>

                            )}

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

};

export default AdminJobs;