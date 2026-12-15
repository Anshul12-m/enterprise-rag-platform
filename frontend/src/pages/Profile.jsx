import { UserCircle } from "lucide-react";

import useAuthStore from "../store/authStore";

const Profile = () => {

    const user = useAuthStore(state => state.user);

    return (

        <div className="max-w-3xl bg-white rounded-xl shadow-sm p-8">

            <div className="flex items-center gap-4 mb-8">

                <UserCircle
                    size={70}
                    className="text-blue-600"
                />

                <div>

                    <h1 className="text-2xl font-bold">

                        {user?.name}

                    </h1>

                    <p className="text-slate-500">

                        {user?.email}

                    </p>

                </div>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div className="bg-slate-50 p-4 rounded-lg">

                    <p className="text-sm text-slate-500">
                        Full Name
                    </p>

                    <p className="font-semibold mt-1">
                        {user?.name}
                    </p>

                </div>

                <div className="bg-slate-50 p-4 rounded-lg">

                    <p className="text-sm text-slate-500">
                        Email Address
                    </p>

                    <p className="font-semibold mt-1">
                        {user?.email}
                    </p>

                </div>

                <div className="bg-slate-50 p-4 rounded-lg">

                    <p className="text-sm text-slate-500">
                        Role
                    </p>

                    <p className="font-semibold mt-1 capitalize">

                        {user?.role?.replaceAll("_", " ")}

                    </p>

                </div>

                <div className="bg-slate-50 p-4 rounded-lg">

                    <p className="text-sm text-slate-500">
                        Account Status
                    </p>

                    <p className={`font-semibold mt-1 ${
                        user?.status === "active"
                            ? "text-green-600"
                            : "text-red-600"
                    }`}>

                        {user?.status}

                    </p>

                </div>

                <div className="bg-slate-50 p-4 rounded-lg break-all">

                    <p className="text-sm text-slate-500">
                        Organization ID
                    </p>

                    <p className="font-semibold mt-1">

                        {user?.organizationId || "Not assigned"}

                    </p>

                </div>

                <div className="bg-slate-50 p-4 rounded-lg">

                    <p className="text-sm text-slate-500">
                        Department
                    </p>

                    <p className="font-semibold mt-1">

                        {user?.departmentId || "Not assigned"}

                    </p>

                </div>

            </div>

        </div>

    );

};

export default Profile;