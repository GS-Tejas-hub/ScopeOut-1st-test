import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import Layout from ".";
import StartWithAILayout from '../StartWithAI/Layout'

interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const isAuthenticated = Boolean(localStorage.getItem("token"));
  const location = useLocation();
  const noSidebarPaths = ['/blank-canvas', '/internal-canvas']; // Add more paths if needed
  const showSidebar = !noSidebarPaths.includes(location.pathname);



  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (location.pathname.includes('start-with-ai')) {
    return <StartWithAILayout isAuthenticated={isAuthenticated}>{children}</StartWithAILayout>;
  }
  if (showSidebar) {
    // If showSidebar is true, render the Layout WITH the sidebar
    return <Layout isAuthenticated={isAuthenticated}>{children}</Layout>;
  } else {
    // If showSidebar is false  render ONLY the children

    return <>{children}</>;
  }

};

export default ProtectedRoute;
