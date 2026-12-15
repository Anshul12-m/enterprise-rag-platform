import api from "../api/axiosInstance";


export const getOverview = async () => {

    const response = await api.get(
        "/analytics/overview"
    );

    return response.data;

};


export const getUsage = async (period = "daily") => {

    const response = await api.get(
        `/analytics/usage?period=${period}`
    );

    return response.data;

};


export const getTokenConsumption = async () => {

    const response = await api.get(
        "/analytics/token-consumption"
    );

    return response.data;

};


export const getDocumentStats = async () => {

    const response = await api.get(
        "/analytics/documents"
    );

    return response.data;

};


export const getKnowledgeBaseUsage = async () => {

    const response = await api.get(
        "/analytics/knowledge-bases"
    );

    return response.data;

};