import api from "../api/axiosInstance";


// Get Queue Statistics

export const getJobOverview = async () => {

    const response = await api.get(
        "/admin/jobs/overview"
    );

    return response.data;

};


// Get Jobs

export const getJobs = async (
    status = "waiting",
    page = 1,
    limit = 20
) => {

    const response = await api.get(
        "/admin/jobs",
        {
            params: {
                status,
                page,
                limit
            }
        }
    );

    return response.data;

};


// Get Job Details

export const getJobDetails = async (jobId) => {

    const response = await api.get(
        `/admin/jobs/${jobId}`
    );

    return response.data;

};


// Retry Failed Job

export const retryJob = async (jobId) => {

    const response = await api.post(
        `/admin/jobs/${jobId}/retry`
    );

    return response.data;

};