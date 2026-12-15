import api from "../api/axiosInstance";


export const getAuditLogs = async (filters = {}) => {

    const params = {};

    Object.entries(filters).forEach(([key, value]) => {

        if (

            value !== "" &&

            value !== null &&

            value !== undefined

        ) {

            params[key] = value;

        }

    });


    const response = await api.get(

        "/audit-logs",

        { params }

    );


    return response.data;

};