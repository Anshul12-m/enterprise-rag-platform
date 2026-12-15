import api from "../api/axiosInstance";

// Ask Question

export const askQuestion = async (data) => {

    const response = await api.post(
        "/ai/chat",
        data
    );

    return response.data;

};

// Submit Feedback

export const submitFeedback = async (data) => {

    const response = await api.post(
        "/ai/feedback",
        data
    );

    return response.data;

};

// Get Message Sources

export const getSources = async (messageId) => {

    const response = await api.get(
        `/ai/sources/${messageId}`
    );

    return response.data;

};