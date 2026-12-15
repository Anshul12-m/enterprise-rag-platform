import api from "../api/axiosInstance";


// Get All Documents

export const getDocuments = async (knowledgeBaseId) => {

    const response = await api.get(
        `/documents/${knowledgeBaseId}`
    );

    return response.data;

};


// Upload Multiple Documents

export const uploadDocuments = async (
    knowledgeBaseId,
    files
) => {

    const formData = new FormData();

    for (const file of files) {

        formData.append("files", file);

    }

    const response = await api.post(
        `/documents/${knowledgeBaseId}/upload`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );

    return response.data;

};


// Preview Document

export const previewDocument = async (
    knowledgeBaseId,
    documentId
) => {

    const response = await api.get(
        `/documents/${knowledgeBaseId}/${documentId}/preview`
    );

    return response.data;

};


// Reprocess Document

export const reprocessDocument = async (
    knowledgeBaseId,
    documentId
) => {

    const response = await api.post(
        `/documents/${knowledgeBaseId}/${documentId}/reprocess`
    );

    return response.data;

};