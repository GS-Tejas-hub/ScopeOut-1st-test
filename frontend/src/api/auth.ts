import apiClient from "./axiosConfig";
import axios from "axios";
import { AuthResponse, CreateUserRequest, SigninRequest, SignupRequest, UpdateUserRequest, VerifyEmailRequest } from "./types";
import { storage } from "../firebaseConfig";
import {
    ref as storageRef,
    uploadBytes,
    getDownloadURL,
} from "firebase/storage";

export const signUpUser = async (userData: SignupRequest): Promise<AuthResponse> => {
    try {
        const response = await apiClient.post<AuthResponse>("/auth/signup", userData);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Signup failed!";
    }
};

export const verifyEmail = async (userData: VerifyEmailRequest): Promise<any> => {
    try {
        const response = await apiClient.post<any>("/auth/verify-email", userData);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Verification failed!";
    }
};

export const signInUser = async (userData: SigninRequest): Promise<any> => {
    try {
        const response = await apiClient.post<any>("/auth/signin", userData);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Signin failed!";
    }
};

export const refreshToken = async (): Promise<string> => {
    try {
        const refreshToken = localStorage.getItem("refreshToken"); // Or get it from cookies
        if (!refreshToken) throw new Error("No refresh token found");

        const response = await apiClient.post<{ accessToken: string, refreshToken: string }>("/auth/refresh-token", {
            refreshToken
        });

        // Update tokens in storage
        localStorage.setItem("token", response.data.accessToken);
        localStorage.setItem("refreshToken", response.data.refreshToken);

        return response.data.accessToken;
    } catch (error: any) {
        throw error.response?.data?.message || "Refresh token failed!";
    }
};

export const logout = async (userId: string): Promise<any> => {
    try {
        const response = await apiClient.post<any>("/auth/logout", {
            userId: userId
        });
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Logout failed!";
    }
};

export const forgotPassword = async (email: string): Promise<any> => {
    try {
        const response = await apiClient.post<any>("/auth/forgot-password", {
            email: email
        });
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Forgot Password failed!";
    }
};


export const resetPassword = async (token: string, password: string): Promise<any> => {
    try {
        const response = await apiClient.post<any>("/auth/reset-password", {
            token: token,
            newPassword: password
        });
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Reset Password failed!";
    }
};

export const getUser = async (userid: string): Promise<any> => {
    try {
        const response = await apiClient.get<any>(`/users/profile?id=${userid}`);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "User failed!";
    }
};

export const uploadFile = async (file: any, storagePath: any) => {
    const fileRef = storageRef(storage, storagePath);
    await uploadBytes(fileRef, file);
    const downloadURL = await getDownloadURL(fileRef);
    return downloadURL;
};

export const isProfileExist = async (email: string): Promise<any> => {
    try {
        const response = await apiClient.post<any>("/auth/is-profile", { email: email });
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Creation User failed!";
    }
};

export const createUser = async (userData: CreateUserRequest): Promise<any> => {
    try {
        const response = await apiClient.post<any>("/auth/profile", userData);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Creation User failed!";
    }
};


export const updateUser = async (userData: UpdateUserRequest): Promise<any> => {
    try {
        const response = await apiClient.put<any>("/users/profile", userData);
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Updation failed!";
    }
};

export const uploadAvatar = async (file: File, userId: string): Promise<any> => {
    try {
        const formData = new FormData();
        formData.append('avatar', file);
        formData.append('userId', userId);

        const response = await axios.post<any>(
            `${import.meta.env.VITE_BASE_URL || "http://localhost:8000"}/users/profile/avatar`,
            formData,
            {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem("token")}`,
                },
            }
        );
        return response.data;
    } catch (error: any) {
        throw error.response?.data?.message || "Avatar upload failed!";
    }
};