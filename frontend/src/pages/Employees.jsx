import { useEffect, useState } from "react";

import { Users, UserPlus } from "lucide-react";

import toast from "react-hot-toast";

import {
    addEmployee,
    getEmployees
} from "../services/userService";


const Employees = () => {

    const [employees, setEmployees] = useState([]);

    const [loading, setLoading] = useState(true);

    const [fetching, setFetching] = useState(true);

    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({

        name: "",
        email: "",
        password: "",
        role: "employee"

    });


    // Fetch Employees

    const fetchEmployees = async () => {


        try {

            const data = await getEmployees();

            setEmployees(
                Array.isArray(data)
                    ? data
                    : data.users || data.employees || []
            );

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to fetch employees"
            );

        } finally {

            setFetching(false);

        }

    };


   useEffect(() => {
    const timer = setTimeout(() => {
        fetchEmployees();
    }, 0);

    return () => clearTimeout(timer);
}, [])

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData(previous => ({

            ...previous,

            [name]: value

        }));

    };


    // Add Employee

    const handleSubmit = async (event) => {

        event.preventDefault();

        setLoading(true);

        try {

            await addEmployee(formData);

            toast.success("Employee added successfully");

            setFormData({

                name: "",
                email: "",
                password: "",
                role: "employee"

            });

            setShowForm(false);

            await fetchEmployees();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to add employee"
            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <div>

            {/* Page Header */}

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                <div>

                    <h1 className="text-2xl font-bold flex items-center gap-2">

                        <Users size={28} />

                        Employee Management

                    </h1>

                    <p className="text-slate-500 mt-1">
                        Manage your organization employees
                    </p>

                </div>

                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg"
                >

                    <UserPlus size={18} />

                    {showForm ? "Close Form" : "Add Employee"}

                </button>

            </div>


            {/* Employee Form */}

            {showForm && (

                <form
                    onSubmit={handleSubmit}
                    className="bg-white p-6 rounded-xl shadow-sm mb-6 space-y-4"
                >

                    <h2 className="text-xl font-semibold">
                        Add New Employee
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <input
                            type="text"
                            name="name"
                            placeholder="Employee Name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="border border-slate-300 p-3 rounded-lg"
                        />

                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="border border-slate-300 p-3 rounded-lg"
                        />

                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            minLength={8}
                            required
                            className="border border-slate-300 p-3 rounded-lg"
                        />

                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            className="border border-slate-300 p-3 rounded-lg"
                        >

                            <option value="employee">
                                Employee
                            </option>

                            <option value="knowledge_manager">
                                Knowledge Manager
                            </option>

                        </select>

                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 text-white px-5 py-3 rounded-lg"
                    >

                        {loading ? "Adding..." : "Add Employee"}

                    </button>

                </form>

            )}


            {/* Employees Table */}

            <div className="bg-white rounded-xl shadow-sm overflow-x-auto">

                <table className="w-full text-left">

                    <thead className="bg-slate-100">

                        <tr>

                            <th className="p-4">Name</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Created At</th>

                        </tr>

                    </thead>

                    <tbody>

                        {employees.map(employee => (

                            <tr
                                key={employee._id}
                                className="border-t border-slate-200"
                            >

                                <td className="p-4 font-medium">
                                    {employee.name}
                                </td>

                                <td className="p-4">
                                    {employee.email}
                                </td>

                                <td className="p-4">

                                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">

                                        {employee.role?.replaceAll("_", " ")}

                                    </span>

                                </td>

                                <td className="p-4">

                                    <span className={`px-3 py-1 rounded-full text-sm ${
                                        employee.status === "active"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-red-100 text-red-700"
                                    }`}>

                                        {employee.status}

                                    </span>

                                </td>

                                <td className="p-4">

                                    {new Date(
                                        employee.createdAt
                                    ).toLocaleDateString()}

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                {fetching ? (

                    <p className="p-6 text-center text-slate-500">
                        Loading employees...
                    </p>

                ) : employees.length === 0 && (

                    <p className="p-6 text-center text-slate-500">
                        No employees found
                    </p>

                )}

            </div>

        </div>

    );

};

export default Employees;