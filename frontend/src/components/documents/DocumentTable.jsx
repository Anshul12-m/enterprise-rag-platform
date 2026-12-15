import {
    FileText,
    Eye,
    RefreshCw
} from "lucide-react";

import DocumentStatus from "./DocumentStatus";


const DocumentTable = ({
    documents,
    loading,
    canManage,
    onPreview,
    onReprocess,
    processingId
}) => {


    const formatFileSize = (bytes) => {

        if (bytes < 1024) {

            return `${bytes} Bytes`;

        }

        if (bytes < 1024 * 1024) {

            return `${(bytes / 1024).toFixed(2)} KB`;

        }

        return `${(
            bytes / (1024 * 1024)
        ).toFixed(2)} MB`;

    };


    return (

        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">

            <div className="p-5 border-b border-slate-200">

                <h2 className="text-xl font-semibold">

                    Uploaded Documents

                </h2>

                <p className="text-sm text-slate-500 mt-1">

                    Total Documents: {documents.length}

                </p>

            </div>


            <table className="w-full text-left">

                <thead className="bg-slate-100">

                    <tr>

                        <th className="p-4">Document</th>

                        <th className="p-4">Type</th>

                        <th className="p-4">Size</th>

                        <th className="p-4">Status</th>

                        <th className="p-4">Version</th>

                        <th className="p-4">Uploaded At</th>

                        <th className="p-4">Actions</th>

                    </tr>

                </thead>


                <tbody>

                    {documents.map(document => (

                        <tr
                            key={document._id}
                            className="border-t border-slate-200"
                        >

                            <td className="p-4">

                                <div className="flex items-center gap-3">

                                    <FileText
                                        size={24}
                                        className="text-blue-600 shrink-0"
                                    />

                                    <span className="font-medium">

                                        {document.originalName}

                                    </span>

                                </div>

                            </td>


                            <td className="p-4 uppercase">

                                {document.fileType}

                            </td>


                            <td className="p-4 whitespace-nowrap">

                                {formatFileSize(document.fileSize)}

                            </td>


                            <td className="p-4">

                                <DocumentStatus
                                    status={document.processingStatus}
                                />

                            </td>


                            <td className="p-4">

                                V{document.version || 1}

                            </td>


                            <td className="p-4 whitespace-nowrap">

                                {new Date(
                                    document.createdAt
                                ).toLocaleDateString()}

                            </td>


                            <td className="p-4">

                                <div className="flex items-center gap-3">

                                    <button
                                        title="Preview Document"
                                        onClick={() =>
                                            onPreview(document._id)
                                        }
                                        className="text-blue-600 hover:text-blue-800"
                                    >

                                        <Eye size={20} />

                                    </button>


                                    {canManage &&
                                        document.processingStatus === "Failed" && (

                                        <button
                                            title="Reprocess Document"
                                            disabled={
                                                processingId === document._id
                                            }
                                            onClick={() =>
                                                onReprocess(document._id)
                                            }
                                            className="text-orange-600"
                                        >

                                            <RefreshCw
                                                size={20}
                                                className={
                                                    processingId === document._id
                                                        ? "animate-spin"
                                                        : ""
                                                }
                                            />

                                        </button>

                                    )}

                                </div>

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>


            {loading ? (

                <p className="text-center p-8 text-slate-500">

                    Loading documents...

                </p>

            ) : documents.length === 0 && (

                <p className="text-center p-8 text-slate-500">

                    No documents found

                </p>

            )}

        </div>

    );

};

export default DocumentTable;