import React from 'react';
import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import GridViewIcon from '@mui/icons-material/GridView';
import IntegrationIcon from '@mui/icons-material/Integration';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import HelpIcon from '@mui/icons-material/Help';

interface InternalCanvasMainSidebarProps {
    onNavigate?: (route: string) => void;
}

const InternalCanvasMainSidebar: React.FC<InternalCanvasMainSidebarProps> = ({ onNavigate }) => {
    const menuItems = [
        { id: 'home', label: 'Home', icon: HomeIcon, route: '/home' },
        { id: 'templates', label: 'Templates', icon: GridViewIcon, route: '/templates' },
        { id: 'integrations', label: 'Integrations', icon: IntegrationIcon, route: '/integrations' },
        { id: 'knowledgebase', label: 'Knowledgebase', icon: MenuBookIcon, route: '/knowledge-base' },
        { id: 'support', label: 'Support', icon: HelpIcon, route: '/support' }
    ];

    const handleItemClick = (route: string) => {
        if (onNavigate) {
            onNavigate(route);
        }
    };

    return (
        <Box
            sx={{
                width: '240px',
                backgroundColor: '#fff',
                borderRight: '1px solid #e0e0e0',
                display: 'flex',
                flexDirection: 'column',
                height: '100%'
            }}
        >
            {/* Logo/Brand Section */}
            <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#333' }}>
                    Scopeout
                </Typography>
            </Box>

            {/* Navigation Menu */}
            <Box sx={{ flex: 1, py: 2 }}>
                <List sx={{ px: 2 }}>
                    {menuItems.map((item) => {
                        const IconComponent = item.icon;
                        return (
                            <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
                                <ListItemButton
                                    onClick={() => handleItemClick(item.route)}
                                    sx={{
                                        borderRadius: '8px',
                                        py: 1.5,
                                        px: 2,
                                        '&:hover': {
                                            backgroundColor: '#f5f5f5'
                                        },
                                        '&.Mui-selected': {
                                            backgroundColor: '#e3f2fd',
                                            '&:hover': {
                                                backgroundColor: '#e3f2fd'
                                            }
                                        }
                                    }}
                                >
                                    <ListItemIcon sx={{ minWidth: '40px' }}>
                                        <IconComponent sx={{ fontSize: '20px', color: '#666' }} />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={item.label}
                                        sx={{
                                            '& .MuiListItemText-primary': {
                                                fontSize: '14px',
                                                fontWeight: 500,
                                                color: '#333'
                                            }
                                        }}
                                    />
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>
            </Box>
        </Box>
    );
};

export default InternalCanvasMainSidebar;
