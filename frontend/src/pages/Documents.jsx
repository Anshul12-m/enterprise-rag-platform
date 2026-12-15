import {
    useEffect,
    useState,
    useCallback
} from "react";

import { useSearchParams } from "react-router-dom";

import {
    FileText,
    RefreshCw
} from "lucide-react";

import toast from "react-hot-toast";

import useAuthStore from "../store/authStore";

import DocumentUpload from "../components/documents/DocumentUpload";

import DocumentTable from "../components/documents/DocumentTable";

import {
    getKnowledgeBases
} from "../services/knowledgeBaseService";

import {
    getDocuments,
    previewDocument,
    reprocessDocument
} from "../services/documentService";


const Documents = () => {

    const user = useAuthStore(state => state.user);

    const [searchParams, setSearchParams] = useSearchParams();

    const requestedId = searchParams.get("knowledgeBaseId") || "";

    const [knowledgeBases, setKnowledgeBases] = useState([]);

    const [knowledgeBasesLoading, setKnowledgeBasesLoading] = useState(true);

    const [documents, setDocuments] = useState([]);

    const [loading, setLoading] = useState(false);

    const [processingId, setProcessingId] = useState(null);


    // Role Based Permission

    const canManage = [

        "organization_admin",

        "knowledge_manager"

    ].includes(user?.role);


    // Validate Selected Knowledge Base

    const selectedKnowledgeBaseId = knowledgeBases.some(
        kb => kb._id === requestedId
    )
        ? requestedId
        : knowledgeBases[0]?._id || "";


    // Fetch Knowledge Bases

    useEffect(() => {

        const fetchKnowledgeBases = async () => {

            try {

                const data = await getKnowledgeBases();

                const list = Array.isArray(data)
                    ? data
                    : data.knowledgeBases || [];

                setKnowledgeBases(list);

            } catch (error) {

                toast.error(
                    "Failed to load knowledge bases"
                );

            } finally {

                setKnowledgeBasesLoading(false);

            }

        };

        fetchKnowledgeBases();

    }, []);


    // Fetch Documents

    const fetchDocuments = useCallback(async (
        showLoading = true,
        signal
    ) => {

        if (!selectedKnowledgeBaseId) {

            return;

        }

        if (showLoading) {

            setLoading(true);

        }


        try {

            const data = await getDocuments(
                selectedKnowledgeBaseId
            );

            if (signal?.aborted) {

                return;

            }

            const list = Array.isArray(data)
                ? data
                : data.documents || [];

            setDocuments(list);

        } catch (error) {

            if (!signal?.aborted && showLoading) {

                toast.error(
                    error.response?.data?.message ||
                    "Failed to fetch documents"
                );

            }

        } finally {

            if (!signal?.aborted && showLoading) {

                setLoading(false);

            }

        }

    }, [selectedKnowledgeBaseId]);


    // Initial Document Fetch

    useEffect(() => {

        const controller = new AbortController();

        setDocuments([]);

        fetchDocuments(true, controller.signal);

        return () => controller.abort();

    }, [fetchDocuments]);


    // Check Active Processing

    const hasActiveDocuments = documents.some(
        document => [

            "Uploaded",

            "Queued",

            "Extracting Text",

            "Chunking",

            "Generating Embeddings",

            "Indexing"

        ].includes(document.processingStatus)
    );


    // Automatic Polling

    useEffect(() => {

        if (!hasActiveDocuments) {

            return;

        }

        const controller = new AbortController();

        let timer;


        const pollDocuments = async () => {

            await fetchDocuments(
                false,
                controller.signal
            );

            if (!controller.signal.aborted) {

                timer = setTimeout(
                    pollDocuments,
                    3000
                );

            }

        };


        timer = setTimeout(
            pollDocuments,
            3000
        );


        return () => {

            controller.abort();

            clearTimeout(timer);

        };

    }, [hasActiveDocuments, fetchDocuments]);


    // Preview Document

    const handlePreview = async (documentId) => {

        const previewWindow = window.open(
            "about:blank",
            "_blank"
        );

        if (!previewWindow) {

            toast.error(
                "Please allow browser popups"
            );

            return;

        }

        previewWindow.opener = null;


        try {

            const data = await previewDocument(

                selectedKnowledgeBaseId,

                documentId

            );


            const url = data.signedUrl ||
                        data.previewUrl ||
                        data.url;


            if (!url) {

                throw new Error(
                    "Preview URL not found"
                );

            }

            const parsedUrl = new URL(url);

            if (parsedUrl.protocol !== "https:") {

                throw new Error("Invalid preview URL");

            }

            previewWindow.location.href = url;

        } catch (error) {

            previewWindow.close();

            toast.error(

                error.response?.data?.message ||

                error.message ||

                "Failed to preview document"

            );

        }

    };


    // Reprocess Failed Document

    const handleReprocess = async (documentId) => {

        setProcessingId(documentId);


        try {

            await reprocessDocument(

                selectedKnowledgeBaseId,

                documentId

            );

            toast.success(
                "Document added to processing queue"
            );

            await fetchDocuments();

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Failed to reprocess document"

            );

        } finally {

            setProcessingId(null);

        }

    };


    return (

        <div>

            {/* Page Header */}

            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">

                <div>

                    <h1 className="text-2xl font-bold flex items-center gap-2">

                        <FileText size={28} />

                        Document Management

                    </h1>

                    <p className="text-slate-500 mt-1">

                        Upload, process and manage knowledge documents.

                    </p>

                </div>

                <button
                    onClick={() => fetchDocuments()}
                    disabled={!selectedKnowledgeBaseId || loading}
                    className="flex items-center gap-2 bg-white border border-slate-300 px-4 py-3 rounded-lg"
                >

                    <RefreshCw size={18} />

                    Refresh

                </button>

            </div>


            {/* Knowledge Base Selection */}

            <div className="bg-white p-5 rounded-xl shadow-sm mb-6">

                <label className="block font-medium mb-3">

                    Select Knowledge Base

                </label>

                <select
                    value={selectedKnowledgeBaseId}
                    disabled={knowledgeBasesLoading}
                    onChange={event => {

                        setSearchParams({

                            knowledgeBaseId: event.target.value

                        });

                    }}
                    className="w-full border border-slate-300 rounded-lg p-3"
                >

                    <option value="" disabled>

                        {knowledgeBasesLoading
                            ? "Loading knowledge bases..."
                            : "Select Knowledge Base"}

                    </option>

                    {knowledgeBases.map(kb => (

                        <option
                            key={kb._id}
                            value={kb._id}
                        >

                            {kb.name}

                        </option>

                    ))}

                </select>

            </div>


            {/* Upload Component */}

            {canManage && selectedKnowledgeBaseId && (

                <DocumentUpload
                    key={selectedKnowledgeBaseId}
                    knowledgeBaseId={selectedKnowledgeBaseId}
                    onUploadSuccess={fetchDocuments}
                />

            )}


            {/* Processing Indicator */}

            {hasActiveDocuments && (

                <div className="bg-blue-50 text-blue-700 p-4 rounded-lg mb-5 flex items-center gap-3">

                    <RefreshCw
                        size={20}
                        className="animate-spin"
                    />

                    Documents are processing.
                    Status updates automatically.

                </div>

            )}


            {/* Document Table */}

            {selectedKnowledgeBaseId ? (

                <DocumentTable
                    documents={documents}
                    loading={loading}
                    canManage={canManage}
                    onPreview={handlePreview}
                    onReprocess={handleReprocess}
                    processingId={processingId}
                />

            ) : (

                <div className="bg-white p-8 rounded-xl text-center text-slate-500">

                    {knowledgeBasesLoading
                        ? "Loading..."
                        : "No accessible knowledge base found."}

                </div>

            )}

        </div>

    );

};

export default Documents;