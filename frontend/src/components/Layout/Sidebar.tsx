import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, Box, Divider } from "@mui/material";
import { HomeOutlined, GridView, HubOutlined, MenuBookOutlined, HelpOutline } from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";

const menuItems = [
    { text: "Home", icon: <HomeOutlined />, path: "/home" },
    { text: "Templates", icon: <GridView />, path: "/templates" },
    { text: "Integrations", icon: <HubOutlined />, path: "/integrations" },
    { text: "Knowledgebase", icon: <MenuBookOutlined />, path: "/knowledge-base" },

];

const Sidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: 250,
                flexShrink: 0,
                "& .MuiDrawer-paper": { width: 250, boxSizing: "border-box", border: "none" },
                mt: 8,

            }}
        >
            <Box sx={{ mt: 8 }} />
            <List>
                {menuItems.map((item) => (
                    <ListItemButton
                        key={item.text}
                        onClick={() => navigate(item.path)}
                        sx={{
                            borderRadius: "10px",
                            mx: 1,
                            my: 2,
                            backgroundColor: location.pathname.startsWith(item.path) ? "#f5f5f5" : "transparent",
                            "&:hover": { backgroundColor: "#f5f5f5" }
                        }}
                    >
                        <ListItemIcon sx={{ fontFamily: "Space Grotesk, sans-serif", color: "black" }}>{item.icon}</ListItemIcon>
                        <ListItemText primary={item.text} primaryTypographyProps={{
                            fontFamily: "Space Grotesk, sans-serif",
                            fontSize: "0.875rem",
                            color: "black",
                            fontWeight: location.pathname.startsWith(item.path) ? 700 : 400, // Active item bold
                        }} />
                    </ListItemButton>
                ))}
            </List>
            <Divider />
            <Box sx={{ height: "300px" }}></Box>
            <Divider />
            <List>
                <ListItemButton
                    sx={{
                        borderRadius: "10px",
                        mx: 1,
                        my: 0.5,
                        "&:hover": { backgroundColor: "#f5f5f5" }
                    }}
                >
                    <ListItemIcon sx={{ fontFamily: "Space Grotesk, sans-serif", color: "black" }}><HelpOutline /></ListItemIcon>
                    <ListItemText primary={'Support'} primaryTypographyProps={{
                        fontFamily: "Space Grotesk, sans-serif",
                        fontSize: "0.875rem",
                        color: "black",
                        fontWeight: 400, // Active item bold
                    }} />
                </ListItemButton>
            </List>
        </Drawer>
    );
};

export default Sidebar;
