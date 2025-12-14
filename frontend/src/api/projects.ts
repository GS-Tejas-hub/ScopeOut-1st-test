import apiClient from "./axiosConfig";
import { ProjectRequest, CanvasData } from "./types";

export const createProject = async (projectRequest: ProjectRequest): Promise<any> => {
    try {
        const response = await apiClient.post<any>(`/projects/`, projectRequest);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Create Projects failed!";
    }
};

export const getProjects = async (): Promise<any> => {
    try {
        const response = await apiClient.get<any>(`/projects/`);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Fetch Projects failed!";
    }
};

export const getProjectById = async (id: string): Promise<any> => {
    try {
        const response = await apiClient.get<any>(`/projects/${id}`);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Fetch Projects details failed!";
    }
};

export const updateProjectById = async (id: string, projectRequest: ProjectRequest): Promise<any> => {
    try {
        const response = await apiClient.put<any>(`/projects/${id}`, projectRequest);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Update Projects details failed!";
    }
};

export const deleteProjectById = async (id: string): Promise<any> => {
    try {
        const response = await apiClient.delete<any>(`/projects/${id}`);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Delete Projects details failed!";
    }
};

export const autoSaveCanvas = async (id: string, canvasData: CanvasData): Promise<any> => {
    try {
        const response = await apiClient.put<any>(`/projects/${id}/autosave`, canvasData);
        return response.data;
    } catch (error: any) {
        // Handle specific error cases
        if (error.response?.status === 413) {
            throw new Error("Canvas data is too large to save. Please reduce the size of your canvas content.");
        } else if (error.response?.data?.message) {
            throw new Error(error.response.data.message);
        } else {
            throw new Error("Auto-save failed! Please try again.");
        }
    }
};