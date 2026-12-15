import {
    CheckCircle,
    XCircle,
    LoaderCircle,
    Clock
} from "lucide-react";


const DocumentStatus = ({ status }) => {

    const statusColors = {

        Uploaded: "bg-slate-100 text-slate-700",

        Queued: "bg-yellow-100 text-yellow-700",

        "Extracting Text": "bg-blue-100 text-blue-700",

        Chunking: "bg-purple-100 text-purple-700",

        "Generating Embeddings": "bg-indigo-100 text-indigo-700",

        Indexing: "bg-orange-100 text-orange-700",

        Completed: "bg-green-100 text-green-700",

        Failed: "bg-red-100 text-red-700"

    };


    const getIcon = () => {

        if (status === "Completed") {

            return <CheckCircle size={15} />;

        }

        if (status === "Failed") {

            return <XCircle size={15} />;

        }

        if (
            status === "Queued" ||
            status === "Uploaded"
        ) {

            return <Clock size={15} />;

        }

        return (

            <LoaderCircle
                size={15}
                className="animate-spin"
            />

        );

    };


    return (

        <span
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                statusColors[status] ||
                "bg-slate-100 text-slate-700"
            }`}
        >

            {getIcon()}

            {status || "Unknown"}

        </span>

    );

};

export default DocumentStatus;