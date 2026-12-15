import { NavLink, useNavigate } from "react-router-dom";

import {

    BrainCircuit,
    LayoutDashboard,
    MessageSquare,
    Database,
    FileText,
    Users,
    Building2,
    UserCircle,
    LogOut,
    Search,
    BarChart3,
    ShieldCheck,Settings,
Gauge,
ListChecks,
ClipboardList

} from "lucide-react";

import toast from "react-hot-toast";

import useAuthStore from "../../store/authStore";

import useChatStore from "../../store/chatStore";


const Sidebar = () => {

    const navigate = useNavigate();

    const user = useAuthStore(state => state.user);

    const logout = useAuthStore(state => state.logout);

    const sending = useChatStore(state => state.sending);

    const loading = useChatStore(state => state.loading);

    const resetChat = useChatStore(state => state.resetChat);


    // Organization User Menu

    const menuItems = [

        {
            name: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard
        },

        {
            name: "AI Chat",
            path: "/chat",
            icon: MessageSquare
        },

        {
            name: "Knowledge Bases",
            path: "/knowledge-bases",
            icon: Database
        },

        {
            name: "Documents",
            path: "/documents",
            icon: FileText
        },

        {
            name: "Employees",
            path: "/employees",
            icon: Users,
            roles: ["organization_admin"]
        },

        {
            name: "Organization",
            path: "/organization",
            icon: Building2
        },

        {
            name: "Advanced Search",
            path: "/search",
            icon: Search
        },

        {
            name: "Analytics",
            path: "/analytics",
            icon: BarChart3,
            roles: ["organization_admin"]
        },

        {
            name: "Profile",
            path: "/profile",
            icon: UserCircle
        },
        {
    name: "Usage & Limits",
    path: "/usage",
    icon: Gauge,
    roles: ["organization_admin"]
},
{
    name: "Audit Logs",
    path: "/audit-logs",
    icon: ClipboardList,
    roles: ["organization_admin"]
},

    ];


    // Super Admin Menu

 const adminMenuItems = [

    {
        name: "Admin Dashboard",
        path: "/admin/dashboard",
        icon: LayoutDashboard
    },

    {
        name: "Organizations",
        path: "/admin/organizations",
        icon: Building2
    },

    {
        name: "Manage Users",
        path: "/admin/users",
        icon: Users
    },

    {
        name: "AI Configuration",
        path: "/admin/ai-config",
        icon: Settings
    },

    {
        name: "Job Monitoring",
        path: "/admin/jobs",
        icon: ListChecks
    },

    {
        name: "Audit Logs",
        path: "/admin/audit-logs",
        icon: ClipboardList
    },

    {
        name: "Platform Analytics",
        path: "/analytics",
        icon: BarChart3
    },

    {
        name: "Profile",
        path: "/profile",
        icon: UserCircle
    }

];

    // Select Menu According to Role

    const filteredMenu = user?.role === "super_admin"

        ? adminMenuItems

        : menuItems.filter(item => {

            if (!user?.organizationId) {

                return [

                    "/organization",

                    "/profile"

                ].includes(item.path);

            }

            return !item.roles ||

                item.roles.includes(user?.role);

        });


    const handleLogout = () => {

        if (sending || loading) {

            toast.error("Please wait for the current request");

            return;

        }


        resetChat();

        logout();

        toast.success("Logged out successfully");

        navigate("/login");

    };


    return (

        <aside className="w-full md:w-64 shrink-0
        bg-slate-900 text-white flex flex-col
        md:min-h-screen">

            {/* Logo */}

            <div className="p-5 border-b border-slate-700">

                <div className="flex items-center gap-3">

                    {user?.role === "super_admin"

                        ? <ShieldCheck
                            size={32}
                            className="text-blue-400"
                          />

                        : <BrainCircuit
                            size={32}
                            className="text-blue-400"
                          />

                    }

                    <div>

                        <h1 className="font-bold text-lg">

                            Enterprise AI

                        </h1>

                        <p className="text-xs text-slate-400">

                            {user?.role === "super_admin"

                                ? "Super Admin Panel"

                                : "Knowledge Assistant"

                            }

                        </p>

                    </div>

                </div>

            </div>


            {/* Navigation */}

            <nav className="flex-1 p-4 space-y-2">

                {filteredMenu.map(item => {

                    const Icon = item.icon;

                    return (

                        <NavLink

                            key={item.path}

                            to={item.path}

                            className={({ isActive }) =>

                                `flex items-center gap-3
                                px-4 py-3 rounded-lg
                                transition-colors

                                ${isActive

                                    ? "bg-blue-600 text-white"

                                    : "text-slate-300 hover:bg-slate-800"

                                }`

                            }

                        >

                            <Icon size={20} />

                            <span>{item.name}</span>

                        </NavLink>

                    );

                })}

            </nav>


            {/* Logout */}

            <div className="p-4 border-t border-slate-700">

                <button

                    onClick={handleLogout}

                    className="flex items-center gap-3
                    w-full px-4 py-3 rounded-lg
                    text-red-400 hover:bg-slate-800"

                >

                    <LogOut size={20} />

                    Logout

                </button>

            </div>

        </aside>

    );

};

export default Sidebar;