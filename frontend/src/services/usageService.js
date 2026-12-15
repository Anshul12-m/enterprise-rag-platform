import api from "../api/axiosInstance";


export const getMyOrganizationUsage = async () => {

    const response = await api.get("/usage");

    return response.data;

};