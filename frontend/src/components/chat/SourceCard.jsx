import {
    FileText,
    ExternalLink
} from "lucide-react";

import toast from "react-hot-toast";

import {
    previewDocument
} from "../../services/documentService";


const SourceCard = ({ source }) => {

    const handlePreview = async () => {

        const previewWindow = window.open(
            "about:blank",
            "_blank"
        );

        if (!previewWindow) {

            toast.error("Please allow browser popups");

            return;

        }

        previewWindow.opener = null;

        try {

            const data = await previewDocument(

                source.knowledgeBaseId,

                source.documentId

            );

            const url = data.signedUrl ||
                        data.previewUrl ||
                        data.url;

            if (!url || new URL(url).protocol !== "https:") {

                throw new Error("Invalid document URL");

            }

            previewWindow.location.href = url;

        } catch (error) {

            previewWindow.close();

            toast.error(
                error.response?.data?.message ||
                "Failed to open document"
            );

        }

    };


    return (

        <button
            onClick={handlePreview}
            className="flex items-center gap-3 border border-slate-200 bg-white p-3 rounded-lg text-left hover:bg-blue-50"
        >

            <FileText
                size={24}
                className="text-blue-600 shrink-0"
            />

            <div className="flex-1 min-w-0">

                <p className="text-xs text-blue-600 font-medium">

                    Source {source.sourceNumber}

                </p>

                <p className="text-sm font-medium break-all">

                    {source.documentName}

                </p>

                {source.pageNumber != null && (

                    <p className="text-xs text-slate-500">

                        Page: {source.pageNumber}

                    </p>

                )}

            </div>

            <ExternalLink
                size={16}
                className="text-slate-500"
            />

        </button>

    );

};

export default SourceCard;