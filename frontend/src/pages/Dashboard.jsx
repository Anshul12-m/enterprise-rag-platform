import { useEffect, useState } from "react";

import {
    Users,
    Database,
    FileText,
    MessageSquare,
    Building2
} from "lucide-react";

import toast from "react-hot-toast";

import useAuthStore from "../store/authStore";

import { getOrganization } from "../services/organizationService";

import { getEmployees } from "../services/userService";

import { getKnowledgeBases } from "../services/knowledgeBaseService";

import { getDocuments } from "../services/documentService";

import { getConversations } from "../services/conversationService";


const Dashboard = () => {

    const user = useAuthStore(state => state.user);

    const [organization, setOrganization] = useState(null);

    const [loading, setLoading] = useState(true);

    const [stats, setStats] = useState({

        employees: 0,
        knowledgeBases: 0,
        documents: 0,
        conversations: 0

    });


    useEffect(() => {

        const fetchDashboard = async () => {

            setLoading(true);

            try {

                // Organization

                const organizationData = await getOrganization();

                setOrganization(
                    organizationData.organization ||
                    organizationData
                );


                // Knowledge Bases

                const kbData = await getKnowledgeBases();

                const knowledgeBases = Array.isArray(kbData)
                    ? kbData
                    : kbData.knowledgeBases || [];


                // Documents

                const documentResults = await Promise.all(

                    knowledgeBases.map(kb =>
                        getDocuments(kb._id)
                    )

                );

                let totalDocuments = 0;

                documentResults.forEach(data => {

                    const documents = Array.isArray(data)
                        ? data
                        : data.documents || [];

                    totalDocuments += documents.length;

                });


                // Conversations

                const conversationData = await getConversations();

                const conversations = Array.isArray(conversationData)
                    ? conversationData
                    : conversationData.conversations || [];


                // Employees

                let totalEmployees = 0;

                if (user?.role === "organization_admin") {

                    const employeeData = await getEmployees();

                    const employees = Array.isArray(employeeData)
                        ? employeeData
                        : employeeData.users ||
                          employeeData.employees || [];

                    totalEmployees = employees.length;

                }


                // Update Stats

                setStats({

                    employees: totalEmployees,

                    knowledgeBases: knowledgeBases.length,

                    documents: totalDocuments,

                    conversations: conversations.length

                });

            } catch (error) {

                toast.error(
                    error.response?.data?.message ||
                    "Failed to load dashboard"
                );

            } finally {

                setLoading(false);

            }

        };

        fetchDashboard();

    }, [user?.role]);


    const cards = [

        {
            title: "Employees",
            value: stats.employees,
            icon: Users,
            color: "bg-blue-100 text-blue-600",
            adminOnly: true
        },
        {
            title: "Accessible Knowledge Bases",
            value: stats.knowledgeBases,
            icon: Database,
            color: "bg-purple-100 text-purple-600"
        },
        {
            title: "Accessible Documents",
            value: stats.documents,
            icon: FileText,
            color: "bg-green-100 text-green-600"
        },
        {
            title: "My Conversations",
            value: stats.conversations,
            icon: MessageSquare,
            color: "bg-orange-100 text-orange-600"
        }

    ];


    return (

        <div>

            {/* Welcome Section */}

            <div className="bg-blue-600 text-white p-8 rounded-xl mb-6">

                <h1 className="text-3xl font-bold">

                    Welcome, {user?.name}

                </h1>

                <p className="mt-2 text-blue-100">

                    Manage your organization knowledge with AI.

                </p>

                <div className="flex items-center gap-2 mt-5">

                    <Building2 size={20} />

                    {organization?.organizationName ||
                        "Your Organization"}

                </div>

            </div>


            {/* Statistics Cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                {cards
                    .filter(card =>

                        !card.adminOnly ||
                        user?.role === "organization_admin"

                    )
                    .map(card => {

                        const Icon = card.icon;

                        return (

                            <div
                                key={card.title}
                                className="bg-white rounded-xl shadow-sm p-6"
                            >

                                <div className={`w-fit p-3 rounded-lg ${card.color}`}>

                                    <Icon size={26} />

                                </div>

                                <h3 className="text-slate-500 mt-4">

                                    {card.title}

                                </h3>

                                <h2 className="text-3xl font-bold mt-2">

                                    {loading ? "..." : card.value}

                                </h2>

                            </div>

                        );

                    })}

            </div>


            {/* Information Section */}

            <div className="bg-white rounded-xl shadow-sm p-6 mt-6">

                <h2 className="text-xl font-semibold mb-4">

                    How Enterprise AI Works

                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    <div className="bg-slate-50 p-4 rounded-lg">

                        <h3 className="font-semibold">
                            1. Upload Documents
                        </h3>

                        <p className="text-sm text-slate-500 mt-2">
                            Upload documents into your knowledge bases.
                        </p>

                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg">

                        <h3 className="font-semibold">
                            2. AI Processing
                        </h3>

                        <p className="text-sm text-slate-500 mt-2">
                            Documents are processed and converted into embeddings.
                        </p>

                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg">

                        <h3 className="font-semibold">
                            3. Ask Questions
                        </h3>

                        <p className="text-sm text-slate-500 mt-2">
                            Get AI-generated answers with document references.
                        </p>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default Dashboard;