import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
    Database,
    Plus,
    FolderOpen,
    Globe,
    Lock
} from "lucide-react";

import toast from "react-hot-toast";

import useAuthStore from "../store/authStore";

import {
    createKnowledgeBase,
    getKnowledgeBases
} from "../services/knowledgeBaseService";


const KnowledgeBases = () => {

    const navigate = useNavigate();

    const user = useAuthStore(state => state.user);

    const [knowledgeBases, setKnowledgeBases] = useState([]);

    const [showForm, setShowForm] = useState(false);

    const [loading, setLoading] = useState(true);

    const [fetching, setFetching] = useState(true);

    const [formData, setFormData] = useState({

        name: "",
        description: "",
        accessControl: "organization"

    });


    const canCreate = [

        "organization_admin",
        "knowledge_manager"

    ].includes(user?.role);


    // Fetch Knowledge Bases

    const fetchKnowledgeBases = async () => {


        try {

            const data = await getKnowledgeBases();

            setKnowledgeBases(

                Array.isArray(data)
                    ? data
                    : data.knowledgeBases || []

            );

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to load knowledge bases"
            );

        } finally {

            setFetching(false);

        }

    };


    useEffect(() => {
    const timer = setTimeout(() => {
        fetchKnowledgeBases();
    }, 0);

    return () => clearTimeout(timer);
}, []);


    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData(previous => ({

            ...previous,

            [name]: value

        }));

    };


    // Create Knowledge Base

    const handleSubmit = async (event) => {

        event.preventDefault();

        setLoading(true);

        try {

            await createKnowledgeBase(formData);

            toast.success(
                "Knowledge base created successfully"
            );

            setFormData({

                name: "",
                description: "",
                accessControl: "organization"

            });

            setShowForm(false);

            await fetchKnowledgeBases();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to create knowledge base"
            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <div>

            {/* Header */}

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                <div>

                    <h1 className="text-2xl font-bold flex items-center gap-2">

                        <Database size={28} />

                        Knowledge Bases

                    </h1>

                    <p className="text-slate-500 mt-1">
                        Manage your organization knowledge
                    </p>

                </div>

                {canCreate && (

                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg"
                    >

                        <Plus size={20} />

                        {showForm
                            ? "Close Form"
                            : "Create Knowledge Base"}

                    </button>

                )}

            </div>


            {/* Create Knowledge Base Form */}

            {showForm && canCreate && (

                <form
                    onSubmit={handleSubmit}
                    className="bg-white p-6 rounded-xl shadow-sm mb-6 space-y-4"
                >

                    <h2 className="text-xl font-semibold">
                        Create Knowledge Base
                    </h2>

                    <input
                        type="text"
                        name="name"
                        placeholder="Knowledge Base Name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full border border-slate-300 p-3 rounded-lg"
                    />

                    <textarea
                        name="description"
                        placeholder="Description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={4}
                        className="w-full border border-slate-300 p-3 rounded-lg"
                    />

                    <select
                        name="accessControl"
                        value={formData.accessControl}
                        onChange={handleChange}
                        className="w-full border border-slate-300 p-3 rounded-lg"
                    >

                        <option value="organization">
                            Organization Access
                        </option>

                        <option value="restricted">
                            Restricted Access
                        </option>

                    </select>

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 text-white px-5 py-3 rounded-lg"
                    >

                        {loading ? "Creating..." : "Create"}

                    </button>

                </form>

            )}


            {/* Knowledge Base Cards */}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

                {knowledgeBases.map(kb => (

                    <div
                        key={kb._id}
                        className="bg-white rounded-xl shadow-sm p-6 border border-slate-200"
                    >

                        <div className="flex justify-between items-start">

                            <div className="bg-blue-100 p-3 rounded-lg">

                                <Database
                                    size={28}
                                    className="text-blue-600"
                                />

                            </div>

                            <span className="flex items-center gap-1 text-xs bg-slate-100 px-3 py-2 rounded-full">

                                {kb.accessControl === "restricted"
                                    ? <Lock size={14} />
                                    : <Globe size={14} />}

                                {kb.accessControl}

                            </span>

                        </div>

                        <h2 className="text-xl font-semibold mt-4">

                            {kb.name}

                        </h2>

                        <p className="text-slate-500 mt-2">

                            {kb.description || "No description"}

                        </p>

                        <p className="text-xs text-slate-400 mt-4">

                            Created:{" "}

                            {new Date(
                                kb.createdAt
                            ).toLocaleDateString()}

                        </p>

                        <button
                            onClick={() =>
                                navigate(
                                    `/documents?knowledgeBaseId=${kb._id}`
                                )
                            }
                            className="mt-5 w-full flex justify-center items-center gap-2 border border-blue-600 text-blue-600 p-3 rounded-lg hover:bg-blue-50"
                        >

                            <FolderOpen size={18} />

                            View Documents

                        </button>

                    </div>

                ))}

            </div>

            {fetching ? (

                <p className="text-center text-slate-500 mt-10">
                    Loading knowledge bases...
                </p>

            ) : knowledgeBases.length === 0 && (

                <p className="text-center text-slate-500 mt-10">
                    No knowledge bases found
                </p>

            )}

        </div>

    );

};

export default KnowledgeBases;