import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Box, Container } from "@mui/material";
import Header from "./Header";
import Sidebar from "./Sidebar";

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
            {/* Header */}
            <Header />
            {location.pathname !== '/profile' && <Sidebar />}
            {/* Page Content */}
            {location.pathname === '/profile' ? <Box sx={{ flexGrow: 1 }}>
                <Box sx={{ mt: 8, p: 4 }}> {children}</Box>
            </Box> : <Box sx={{ ml: 30, flexGrow: 1 }}>
                <Container>{children}</Container>
            </Box>}
        </Box>
    );
};

export default Layout;
