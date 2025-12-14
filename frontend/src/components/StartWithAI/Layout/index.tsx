import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Box } from "@mui/material";

interface LayoutProps {
    children: ReactNode;
    isAuthenticated: boolean;
}

const Layout = ({ children, isAuthenticated }: LayoutProps) => {
    const location = useLocation();
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh", backgroundColor: "#F4F6F7" }}>
            {/* Page Content */}
            {location.pathname === '/profile' ? <Box sx={{ flexGrow: 1 }}>
                <Box sx={{ mt: 8, p: 4 }}> {children}</Box>
            </Box> : <Box sx={{ flexGrow: 1 }}>
                {children}
            </Box>}
        </Box>
    );
};

export default Layout;
