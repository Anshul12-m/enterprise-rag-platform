import api from "../api/axiosInstance";

// Create Conversation

export const createConversation = async (data) => {

    const response = await api.post(
        "/createConversations",
        data
    );

    return response.data;
};


// Get All Conversations

export const getConversations = async () => {

    const response = await api.get(
        "/getConversation"
    );

    return response.data;
};


// Get Single Conversation

export const getConversationById = async (id) => {

    const response = await api.get(
        `/getConversation/${id}`
    );

    return response.data;
};


// Rename Conversation

export const renameConversation = async (id, title) => {

    const response = await api.patch(
        `/renameConversation/${id}`,
        { title }
    );

    return response.data;
};


// Delete Conversation

export const deleteConversation = async (id) => {

    const response = await api.delete(
        `/deleteConversation/${id}`
    );

    return response.data;
};