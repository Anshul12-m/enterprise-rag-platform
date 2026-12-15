import { useEffect, useState } from "react";

import {

    Search,
    RefreshCw,
    Users,
    LoaderCircle

} from "lucide-react";

import toast from "react-hot-toast";

import AdminStatusBadge from
    "../../components/admin/AdminStatusBadge";

import {

    getAllUsers,
    updateUserStatus

} from "../../services/adminService";


const AdminUsers = () => {

    const [users, setUsers] = useState([]);

    const [search, setSearch] = useState("");

    const [roleFilter, setRoleFilter] = useState("all");

    const [statusFilter, setStatusFilter] = useState("all");

    const [loading, setLoading] = useState(true);

    const [busyId, setBusyId] = useState(null);

    const [error, setError] = useState("");


    const fetchUsers = async () => {

        try {


            setError("");

            const data = await getAllUsers();

            setUsers(data.users || []);

        } catch (error) {

            const message =
                error.response?.data?.message ||
                "Failed to fetch users";

            setError(message);

            toast.error(message);

        } finally {

            setLoading(false);

        }

    };

useEffect(() => {
    const timer = setTimeout(() => {
        fetchUsers();
    }, 0);

    return () => clearTimeout(timer);
}, []);

    // Search and Filter Users

    const filteredUsers = users.filter(user => {

        const text = search.toLowerCase();


        const matchesSearch =

            user.name?.toLowerCase().includes(text) ||

            user.email?.toLowerCase().includes(text) ||

            user.organizationId?.organizationName
                ?.toLowerCase().includes(text);


        const matchesRole =

            roleFilter === "all" ||

            user.role === roleFilter;


        const matchesStatus =

            statusFilter === "all" ||

            user.status === statusFilter;


        return matchesSearch &&
            matchesRole &&
            matchesStatus;

    });


    // Activate or Deactivate User

    const handleStatusChange = async (user) => {

        const newStatus = user.status === "active"

            ? "inactive"

            : "active";


        const confirmed = window.confirm(

            `Change ${user.name} status to ${newStatus}?`

        );


        if (!confirmed) return;


        try {

            setBusyId(user._id);


            await updateUserStatus(

                user._id,

                newStatus

            );


            setUsers(previous =>

                previous.map(item =>

                    item._id === user._id

                        ? { ...item, status: newStatus }

                        : item

                )

            );


            toast.success("User status updated");

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Failed to update user status"

            );

        } finally {

            setBusyId(null);

        }

    };


    return (

        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-wrap justify-between
            items-center gap-4">

                <div>

                    <h1 className="text-2xl font-bold">

                        Manage Users

                    </h1>

                    <p className="text-slate-500 mt-1">

                        Manage users across all organizations

                    </p>

                </div>


                <button

                    onClick={fetchUsers}

                    disabled={loading || busyId !== null}

                    className="flex items-center gap-2
                    bg-blue-600 text-white px-4 py-2
                    rounded-lg disabled:opacity-50"

                >

                    <RefreshCw size={18} />

                    Refresh

                </button>

            </div>


            {/* Search and Filters */}

            <div className="bg-white p-4 rounded-xl
            border border-slate-200 flex flex-wrap gap-4">

                <div className="flex items-center gap-2
                border rounded-lg px-3 flex-1 min-w-52">

                    <Search size={18} />

                    <input

                        type="text"

                        placeholder="Search users..."

                        value={search}

                        onChange={e =>
                            setSearch(e.target.value)
                        }

                        className="w-full py-2 outline-none"

                    />

                </div>


                <select

                    value={roleFilter}

                    onChange={e =>
                        setRoleFilter(e.target.value)
                    }

                    className="border rounded-lg px-3 py-2"

                >

                    <option value="all">All Roles</option>

                    <option value="super_admin">
                        Super Admin
                    </option>

                    <option value="organization_admin">
                        Organization Admin
                    </option>

                    <option value="knowledge_manager">
                        Knowledge Manager
                    </option>

                    <option value="employee">
                        Employee
                    </option>

                </select>


                <select

                    value={statusFilter}

                    onChange={e =>
                        setStatusFilter(e.target.value)
                    }

                    className="border rounded-lg px-3 py-2"

                >

                    <option value="all">All Status</option>

                    <option value="active">Active</option>

                    <option value="inactive">Inactive</option>

                </select>

            </div>


            <div className="bg-white rounded-xl
            border border-slate-200 overflow-x-auto">

                {loading ? (

                    <div className="flex justify-center p-10">

                        <LoaderCircle
                            className="animate-spin text-blue-600"
                        />

                    </div>

                ) : error ? (

                    <p className="p-10 text-center text-red-600">

                        {error}

                    </p>

                ) : (

                    <table className="w-full text-left
                    whitespace-nowrap">

                        <thead className="bg-slate-100">

                            <tr>

                                <th className="p-4">Name</th>

                                <th className="p-4">Email</th>

                                <th className="p-4">Organization</th>

                                <th className="p-4">Role</th>

                                <th className="p-4">Status</th>

                                <th className="p-4">Actions</th>

                            </tr>

                        </thead>


                        <tbody>

                            {filteredUsers.map(user => (

                                <tr

                                    key={user._id}

                                    className="border-t
                                    border-slate-200"

                                >

                                    <td className="p-4">

                                        <div className="flex
                                        items-center gap-2">

                                            <Users
                                                size={18}
                                                className="text-blue-600"
                                            />

                                            {user.name}

                                        </div>

                                    </td>


                                    <td className="p-4">

                                        {user.email}

                                    </td>


                                    <td className="p-4">

                                        {user.organizationId
                                            ?.organizationName ||
                                            "Platform / Unassigned"
                                        }

                                    </td>


                                    <td className="p-4">

                                        <span className="bg-purple-100
                                        text-purple-700 px-3 py-1
                                        rounded-full text-xs capitalize">

                                            {user.role?.replaceAll("_", " ")}

                                        </span>

                                    </td>


                                    <td className="p-4">

                                        <AdminStatusBadge
                                            status={user.status}
                                        />

                                    </td>


                                    <td className="p-4">

                                        {user.role === "super_admin" ? (

                                            <span className="text-sm
                                            text-slate-500">

                                                Protected Account

                                            </span>

                                        ) : (

                                            <button

                                                onClick={() =>
                                                    handleStatusChange(user)
                                                }

                                                disabled={busyId !== null}

                                                className={`px-3 py-2
                                                rounded-lg text-sm
                                                disabled:opacity-50

                                                ${user.status === "active"

                                                    ? "bg-red-100 text-red-700"

                                                    : "bg-green-100 text-green-700"
                                                }`}

                                            >

                                                {user.status === "active"

                                                    ? "Deactivate"

                                                    : "Activate"
                                                }

                                            </button>

                                        )}

                                    </td>

                                </tr>

                            ))}


                            {filteredUsers.length === 0 && (

                                <tr>

                                    <td
                                        colSpan={6}
                                        className="p-10 text-center
                                        text-slate-500"
                                    >

                                        No users found

                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                )}

            </div>

        </div>

    );

};

export default AdminUsers;