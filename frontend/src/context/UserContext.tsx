import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { getUser } from "../api/auth";

export interface User {
  fullName: string;
  email: string;
  avatar?: string;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  isChatFullScreen: boolean;
  setIsChatFullScreen: (val: boolean) => void;
  isVoiceChatOpen: boolean;
  setIsVoiceChatOpen: (val: boolean) => void;
  isDraggable: boolean;
  setIsDraggable: (val: boolean) => void;
  isSelectionMode: boolean;
  setIsSelectionMode: (val: boolean) => void;
  isFileSharing: boolean;
  setIsFileSharing: (val: boolean) => void;
  // Add new state for Agentic AI features
  selectedElement: any | null;
  setSelectedElement: (element: any | null) => void;
  aiContext: {
    selectedElement: any | null;
    canvasState: any;
    mode: 'ask' | 'agentic';
  };
  setAiContext: (context: any) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  // Initialize user from localStorage if available
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
      console.error('Error parsing user from localStorage:', error);
      return null;
    }
  });
  const [isChatFullScreen, setIsChatFullScreen] = useState(false);
  const [isVoiceChatOpen, setIsVoiceChatOpen] = useState(false);
  const [isFileSharing, setIsFileSharing] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(true);
  const [isDraggable, setIsDraggable] = useState(true);
  // Add new state for Agentic AI features
  const [selectedElement, setSelectedElement] = useState<any | null>(null);
  const [aiContext, setAiContext] = useState({
    selectedElement: null,
    canvasState: null,
    mode: 'ask' as 'ask' | 'agentic'
  });

  // Save user to localStorage whenever user changes
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      } else {
        localStorage.removeItem('user');
      }
    } catch (error) {
      console.error('Error saving user to localStorage:', error);
    }
  }, [user]);

  // Load user profile on app initialization if token exists but user is not loaded
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const userid = localStorage.getItem('userid');
        
        if (token && userid && !user) {
          const userProfile = await getUser(userid);
          setUser({
            fullName: userProfile.user.fullName,
            email: userProfile.user.email,
            avatar: userProfile.user.avatar
          });
        }
      } catch (error) {
        console.error('Failed to load user profile on initialization:', error);
        // If token is invalid, redirect to login would be handled by axios interceptor
      }
    };

    loadUserProfile();
  }, []); // Only run on mount
  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        isChatFullScreen,
        setIsChatFullScreen,
        isVoiceChatOpen,
        setIsVoiceChatOpen,
        isFileSharing,
        setIsFileSharing,
        isSelectionMode,
        setIsSelectionMode,
        isDraggable,
        setIsDraggable,
        selectedElement,
        setSelectedElement,
        aiContext,
        setAiContext,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used within a UserProvider");
  return context;
};
