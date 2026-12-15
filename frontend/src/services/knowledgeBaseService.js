import api from "../api/axiosInstance";

// Create Knowledge Base
export const createKnowledgeBase = async (data) => {
    const response = await api.post("/knowledge-bases", data);
    return response.data;
};

// Get Knowledge Bases
export const getKnowledgeBases = async () => {
    const response = await api.get("/knowledge-bases");
    return response.data;
};