import api from "../api/axiosInstance";


export const searchDocuments = async (data) => {

    const response = await api.post(

        "/ai/search",

        data

    );

    return response.data;

};