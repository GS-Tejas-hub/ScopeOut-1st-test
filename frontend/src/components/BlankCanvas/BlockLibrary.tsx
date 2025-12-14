import React, { useState, useMemo } from 'react';
import {
    Drawer,
    Box,
    Typography,
    Button,
    Tabs,
    Tab,
    TextField,
    InputAdornment,
    List,
    ListItem,
    ListItemText,
    ListSubheader,
    Chip,
    IconButton
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import { BlockItem } from './types';
import { alpha } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import AskAI from '../../assets/sidebaricons/askAI.svg';
import BlockTypeModal from './BlockTypeModal';


// --- Dummy Data ---
const DUMMY_BLOCKS: BlockItem[] = [
    { id: 'r1', name: 'Interviewer', description: 'Creates & runs structured interviews for user insights.', category: 'Research' },
    { id: 'r2', name: 'Market Analyser', description: 'Evaluate competitors and industry trends.', category: 'Research' },
    { id: 'a1', name: 'Empathy Mapper', description: 'Visualize user emotions and pain points.', category: 'Analyze' },
    { id: 'a2', name: 'Persona Builder', description: 'Identify, map and track evolving user behaviours.', category: 'Analyze' },
    { id: 'd1', name: 'User Journey Mapper', description: 'Map out the steps users take to complete tasks.', category: 'Define' },
    { id: 'd2', name: 'Problem Statement Definer', description: 'Clearly articulate the core user problem.', category: 'Define' },
];

interface BlockLibraryProps {
    open: boolean;
    onClose: () => void;
    onAddNode: (blockData: { id: string, name: string, description: string }) => void;
    onAddMagicalBlock: (blockType: string, title: string) => void;
    setIsAssistantOpen: (val: boolean) => void
}

const BlockLibrary: React.FC<BlockLibraryProps> = ({ open, onClose, onAddNode, onAddMagicalBlock, setIsAssistantOpen }) => {
    const [categoryFilter, setCategoryFilter] = useState<'All' | 'Research' | 'Analyze' | 'Define'>('All');
    const [tabValue, setTabValue] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [isBlockTypeModalOpen, setIsBlockTypeModalOpen] = useState(false);

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        console.log('Tab changed to:', event, newValue);
        setTabValue(newValue);
    };

    const handleNewMagicalBlock = () => {
        setIsBlockTypeModalOpen(true);
    };

    const handleBlockTypeSelect = (blockType: string, title?: string) => {
        onAddMagicalBlock(blockType, title || 'Untitled');
    };

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(event.target.value);
    };

    // Filter and group blocks
    const filteredAndGroupedBlocks = useMemo(() => {
        const filtered = DUMMY_BLOCKS.filter((block) => {
            const matchesSearch =
                block.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                block.description.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesCategory = categoryFilter === 'All' || block.category === categoryFilter;

            return matchesSearch && matchesCategory;
        });

        const grouped: { [key: string]: BlockItem[] } = {};
        filtered.forEach((block) => {
            if (!grouped[block.category]) {
                grouped[block.category] = [];
            }
            grouped[block.category].push(block);
        });
        return grouped;
    }, [searchTerm, categoryFilter]);

    return (
        <Drawer
            variant="persistent"
            anchor="left"
            open={open}
            sx={{
                mr: open ? 5 : 0,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                    boxSizing: 'border-box',
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    overflowY: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    // Position the drawer below the header
                    top: '70px', // Adjust this value based on your header height
                    height: 'calc(100vh - 70px)', // Subtract header height from full viewport height
                    left: '20px',
                    position: 'fixed', // Make sure it's positioned relative to viewport
                },
            }}
        >
            {/* Header - Remove mt: 8 since we're positioning below header */}
            <Box sx={{ p: 2, pb: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.875rem" }}>Magical Block Library</Typography>
                <Box>
                    <Box
                        sx={{
                            borderRadius: '25px',
                            padding: '2px',
                            background: 'linear-gradient(90deg, #5ECCBF, #6048FF)',
                            display: 'inline-block',
                        }}
                    >
                        <Button
                            variant="contained"
                            size='small'
                            onClick={() => setIsAssistantOpen(true)}
                            sx={{
                                backgroundColor: '#F2F6FC',
                                textTransform: 'none',
                                borderRadius: '23px',
                                color: '#000',
                                fontWeight: 500,
                                fontSize: '14px',
                                px: 2,
                                height: '30px',
                                boxShadow: 'none',
                                minWidth: 0,
                            }}
                            startIcon={
                                <img
                                    src={AskAI}
                                    alt="Magic"
                                    style={{ width: 20, height: 20 }}
                                />
                            }
                        >
                            Ask AI
                        </Button>
                    </Box>


                    <IconButton
                        onClick={onClose}
                        size="small"
                        sx={{
                            ml: 2,
                            backgroundColor: '#e5e7eb',
                            color: '#6b7280',
                            width: '24px',
                            height: '24px',
                            '&:hover': {
                                backgroundColor: '#d1d5db',
                                color: '#374151',
                            }
                        }}
                    >
                        <CloseIcon sx={{ fontSize: '12px' }} />
                    </IconButton>
                </Box>
            </Box>

            <Box sx={{ px: 1 }}>
                <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    aria-label="Block Library Tabs"
                    sx={{
                        '& .MuiTabs-indicator': {
                            backgroundColor: '#2B776E'
                        },
                        '& .MuiTab-root.Mui-selected': {
                            color: '#2B776E'
                        }
                    }}
                >
                    <Tab label="Blocks" sx={{ textTransform: 'none', fontSize: '0.875rem', fontWeight: 600 }} />
                    <Tab
                        label={
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                Workflows
                                <Chip label="Coming Soon" size="small" sx={{
                                    ml: 1,
                                    height: '18px',
                                    fontSize: '0.65rem',
                                    bgcolor: '#FFF5E6',
                                    color: '#FFA114',
                                    border: '1px solid #FFA114',
                                    borderRadius: '6px'
                                }} />
                            </Box>
                        }
                        disabled
                        sx={{ textTransform: 'none', fontSize: '0.875rem' }}
                    />
                </Tabs>
            </Box>

            {/* Search Bar */}
            <Box sx={{ p: 2 }}>
                <TextField
                    fullWidth
                    variant="outlined"
                    size="small"
                    placeholder="Search for blocks"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: '#A0A0A0' }} />
                            </InputAdornment>
                        ),
                        sx: {
                            backgroundColor: '#F5F6F8',
                            borderRadius: '8px',
                            border: 'none',
                            boxShadow: 'none',
                            '& .MuiOutlinedInput-notchedOutline': {
                                border: 'none',
                            },
                            '& input::placeholder': {
                                color: '#A0A0A0',
                                opacity: 1,
                            },
                        },
                    }}
                    inputProps={{
                        sx: {
                            paddingY: '10px',
                        },
                    }}
                />
            </Box>

            <Box sx={{ display: 'flex', gap: 1, px: 2, pt: 2 }}>
                {['All', 'Research', 'Analyze', 'Define'].map((category) => (
                    <Button
                        key={category}
                        variant={categoryFilter === category ? 'contained' : 'text'}
                        onClick={() => setCategoryFilter(category as 'All' | 'Research' | 'Analyze' | 'Define')}
                        sx={{
                            textTransform: 'none',
                            borderRadius: '20px',
                            fontWeight: 500,
                            fontSize: '0.875rem',
                            minWidth: 'unset',
                            paddingX: 2,
                            backgroundColor: categoryFilter === category ? '#2B776E' : 'transparent',
                            color: categoryFilter === category ? '#fff' : '#555',
                            '&:hover': {
                                backgroundColor: categoryFilter === category ? '#24685F' : '#f0f0f0',
                            },
                        }}
                    >
                        {category}
                    </Button>
                ))}
            </Box>

            {/* Content Area (Scrollable) */}
            <Box sx={{ flexGrow: 1, overflowY: 'auto', pb: 2 }}>
                {tabValue === 0 && (
                    <List sx={{ py: 0 }}>
                        {Object.entries(filteredAndGroupedBlocks).length > 0 ? (
                            Object.entries(filteredAndGroupedBlocks).map(([category, blocks]) => (
                                <li key={category}>
                                    <ul style={{ padding: 0, margin: 0, listStyle: 'none' }}>
                                        <ListSubheader
                                            sx={{
                                                bgcolor: 'background.paper',
                                                fontWeight: 'bold',
                                                textTransform: 'uppercase',
                                                fontSize: '0.65rem',
                                                py: 0.5,
                                                lineHeight: 'normal',
                                                mt: 1.5,
                                                mb: 0.75,
                                            }}
                                        >
                                            {category}
                                        </ListSubheader>

                                        {blocks.map((block) => (
                                            <ListItem
                                                key={block.id}
                                                sx={{
                                                    pt: 1,
                                                    pb: 1,
                                                    alignItems: 'flex-start',
                                                    cursor: 'pointer',
                                                    borderBottom: '1px solid #e0e0e0',
                                                    mb: 2,
                                                    mt: 1,
                                                }}
                                                onClick={() => onAddNode(block)}
                                            >
                                                <ListItemText
                                                    primary={block.name}
                                                    secondary={block.description}
                                                    primaryTypographyProps={{
                                                        variant: 'body2',
                                                        fontWeight: 'medium',
                                                        fontSize: '0.9rem',
                                                        mb: 0,
                                                    }}
                                                    secondaryTypographyProps={{
                                                        variant: 'caption',
                                                        color: 'text.secondary',
                                                        display: 'block',
                                                        lineHeight: 1.3,
                                                        sx: {
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                        },
                                                    }}
                                                    sx={{ m: 0 }}
                                                />
                                            </ListItem>
                                        ))}
                                    </ul>
                                </li>
                            ))
                        ) : (
                            <Typography sx={{ textAlign: 'center', mt: 4, color: 'text.secondary' }}>
                                No blocks found.
                            </Typography>
                        )}
                    </List>
                )}
                {tabValue === 1 && (
                    <Typography sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>
                        Workflows are coming soon!
                    </Typography>
                )}
            </Box>

            {/* Footer Buttons */}
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
                <Button
                    fullWidth
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleNewMagicalBlock}
                    sx={{
                        textTransform: 'none',
                        borderRadius: '25px',
                        backgroundColor: '#2C7566',
                        color: '#fff',
                        px: 3,
                        py: 1,
                        fontWeight: 500,
                        fontSize: '14px',
                        '&:hover': {
                            backgroundColor: alpha('#2C7566', 0.9),
                        },
                    }}
                >
                    New Magical Block
                </Button>
            </Box>

            {/* Block Type Modal */}
            <BlockTypeModal
                open={isBlockTypeModalOpen}
                onClose={() => setIsBlockTypeModalOpen(false)}
                onSelectBlockType={handleBlockTypeSelect}
            />
        </Drawer>
    );
};

export default BlockLibrary;