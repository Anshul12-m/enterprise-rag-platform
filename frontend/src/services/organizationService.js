import api from "../api/axiosInstance";

// Create Organization
export const createOrganization = async (data) => {
    const response = await api.post("/organizations", data);
    return response.data;
};

// Get Organization
export const getOrganization = async () => {
    const response = await api.get("/organizations");
    return response.data;
};