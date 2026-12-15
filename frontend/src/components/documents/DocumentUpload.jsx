import { useRef, useState } from "react";

import {
    UploadCloud,
    FileText,
    X
} from "lucide-react";

import toast from "react-hot-toast";

import {
    uploadDocuments
} from "../../services/documentService";


const DocumentUpload = ({
    knowledgeBaseId,
    onUploadSuccess
}) => {

    const [files, setFiles] = useState([]);

    const [uploading, setUploading] = useState(false);

    const fileInputRef = useRef(null);


    const allowedExtensions = [

        "pdf",
        "docx",
        "txt",
        "csv",
        "md",
        "markdown"

    ];


    const maxFileSize = 10 * 1024 * 1024;


    // Select Files

    const handleFileChange = (event) => {

        const selectedFiles = Array.from(
            event.target.files
        );

        const validFiles = [];


        for (const file of selectedFiles) {

            const extension = file.name
                .split(".")
                .pop()
                .toLowerCase();


            // File Type Validation

            if (!allowedExtensions.includes(extension)) {

                toast.error(
                    `${file.name}: File type not allowed`
                );

                continue;

            }


            // File Size Validation

            if (file.size > maxFileSize) {

                toast.error(
                    `${file.name}: Maximum size is 10 MB`
                );

                continue;

            }


            validFiles.push(file);

        }


        if (files.length + validFiles.length > 5) {

            toast.error(
                "Maximum 5 files allowed at a time"
            );

            event.target.value = "";

            return;

        }


        setFiles(previous => [

            ...previous,

            ...validFiles

        ]);

        event.target.value = "";

    };


    // Remove Selected File

    const removeFile = (index) => {

        setFiles(previous =>

            previous.filter(
                (_, fileIndex) => fileIndex !== index
            )

        );

    };


    // Upload Documents

    const handleUpload = async () => {

        if (!knowledgeBaseId) {

            toast.error("Select a knowledge base");

            return;

        }

        if (files.length === 0) {

            toast.error("Select at least one file");

            return;

        }


        setUploading(true);


        try {

            const data = await uploadDocuments(
                knowledgeBaseId,
                files
            );

            const results = data.results;

            if (Array.isArray(results)) {

                const failedFiles = results.filter(
                    result =>
                        result.success === false ||
                        result.status === "failed" ||
                        result.status === "Failed"
                );

                if (failedFiles.length > 0) {

                    toast.error(
                        `${failedFiles.length} file(s) failed. Check upload results.`
                    );

                } else {

                    toast.success(
                        "Upload request completed"
                    );

                }

            } else {

                toast.success(
                    "Upload request completed"
                );

            }

            console.log("Upload Results:", data);

            setFiles([]);

            await onUploadSuccess();

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Document upload failed"

            );

        } finally {

            setUploading(false);

        }

    };


    return (

        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">

            <h2 className="text-xl font-semibold mb-4">

                Upload Documents

            </h2>


            {/* File Selection Area */}

            <div
                onClick={() => {

                    if (!uploading) {

                        fileInputRef.current.click();

                    }

                }}
                className="border-2 border-dashed border-blue-300 rounded-xl p-8 text-center cursor-pointer hover:bg-blue-50"
            >

                <UploadCloud
                    size={48}
                    className="mx-auto text-blue-600"
                />

                <h3 className="font-semibold mt-4">

                    Click to select documents

                </h3>

                <p className="text-sm text-slate-500 mt-2">

                    PDF, DOCX, TXT, CSV and Markdown

                </p>

                <p className="text-xs text-slate-400 mt-1">

                    Maximum 5 files, 10 MB per file

                </p>

                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    disabled={uploading}
                    accept=".pdf,.docx,.txt,.csv,.md,.markdown"
                    onChange={handleFileChange}
                    className="hidden"
                />

            </div>


            {/* Selected Files */}

            <div className="space-y-3 mt-5">

                {files.map((file, index) => (

                    <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between bg-slate-50 p-3 rounded-lg"
                    >

                        <div className="flex items-center gap-3">

                            <FileText
                                size={24}
                                className="text-blue-600"
                            />

                            <div>

                                <p className="font-medium break-all">

                                    {file.name}

                                </p>

                                <p className="text-xs text-slate-500">

                                    {(file.size / 1024).toFixed(2)} KB

                                </p>

                            </div>

                        </div>

                        <button
                            disabled={uploading}
                            onClick={() => removeFile(index)}
                            className="text-red-500"
                        >

                            <X size={20} />

                        </button>

                    </div>

                ))}

            </div>


            {/* Upload Button */}

            <button
                onClick={handleUpload}
                disabled={
                    uploading ||
                    files.length === 0 ||
                    !knowledgeBaseId
                }
                className="mt-5 bg-blue-600 text-white px-6 py-3 rounded-lg"
            >

                {uploading
                    ? "Uploading..."
                    : `Upload Documents (${files.length})`}

            </button>

        </div>

    );

};

export default DocumentUpload;