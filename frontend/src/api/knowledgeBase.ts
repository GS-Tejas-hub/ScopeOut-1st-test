import axios from "axios";
import apiClient from "./axiosConfig";
import { KnowledgeBaseDeleteRequest, KnowledgeBaseRequest, KnowledgeBaseUploadRequest } from "./types";

export const createKnowledgeBase = async (knowledgeBaseRequest: KnowledgeBaseRequest): Promise<any> => {
    try {
        const response = await apiClient.post<any>(`/knowledge-base/`, knowledgeBaseRequest);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "create Knowledge base failed!";
    }
};

export const uploadKnowledgeBaseData = async (knowledgeBaseUploadRequest: KnowledgeBaseUploadRequest): Promise<any> => {
    try {
        const response = await axios.post<any>(
            `${import.meta.env.VITE_BASE_URL || "http://localhost:8000"}/knowledge-base/${knowledgeBaseUploadRequest.id}/upload`,
            knowledgeBaseUploadRequest.formData, // Ensure this is FormData
            {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem("token")}`,
                },
            }
        );
        return response.data;
    } catch (error: any) {
        console.error("Upload Error:", error);
        throw error.response?.data?.message || "Create Knowledge Base failed!";
    }
};

export const deleteKnowledgeBaseData = async (knowledgeBaseDeleteRequest: KnowledgeBaseDeleteRequest): Promise<any> => {
    try {
        const response = await apiClient.delete<any>(`/knowledge-base/${knowledgeBaseDeleteRequest.id}/document/${knowledgeBaseDeleteRequest.filename}`);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Create Knowledge Base failed!";
    }
};

export const changeCategory = async (id: string, category: string): Promise<any> => {
    try {
        const response = await apiClient.post<any>(`/knowledge-base/${id}/category`, { category });
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Create Knowledge Base failed!";
    }
};

export const getKnowledgeBaseList = async (): Promise<any> => {
    try {
        const response = await apiClient.get<any>("/knowledge-base");
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Knowledge base failed!";
    }
};

export const getKnowledgeBaseById = async (id: string): Promise<any> => {
    try {
        const response = await apiClient.get<any>(`/knowledge-base/${id}`);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Knowledge base by id failed!";
    }
};