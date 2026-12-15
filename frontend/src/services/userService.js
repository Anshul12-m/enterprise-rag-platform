import api from "../api/axiosInstance";

// Add Employee
export const addEmployee = async (data) => {
    const response = await api.post("/users", data);
    return response.data;
};

// Get Employees
export const getEmployees = async () => {
    const response = await api.get("/users");
    return response.data;
};