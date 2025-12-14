import React from 'react';
import { Box, Button, Typography } from '@mui/material';

interface DeleteTestHelperProps {
    nodes: any[];
    onDeleteAll: () => void;
    onAddTestNode: () => void;
}

const DeleteTestHelper: React.FC<DeleteTestHelperProps> = ({
    nodes,
    onDeleteAll,
    onAddTestNode
}) => {
    return (
        <Box sx={{
            position: 'fixed',
            top: 10,
            right: 10,
            zIndex: 1000,
            backgroundColor: 'white',
            padding: 2,
            borderRadius: 2,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e0e0e0'
        }}>
            <Typography variant="h6" sx={{ mb: 1, fontSize: '0.875rem' }}>
                Delete Test Helper
            </Typography>
            <Typography variant="body2" sx={{ mb: 2, fontSize: '0.75rem' }}>
                Nodes: {nodes.length}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                <Button
                    variant="outlined"
                    size="small"
                    onClick={onAddTestNode}
                    sx={{ fontSize: '0.75rem' }}
                >
                    Add Test Node
                </Button>
                <Button
                    variant="outlined"
                    size="small"
                    onClick={onDeleteAll}
                    sx={{ fontSize: '0.75rem' }}
                >
                    Delete All Nodes
                </Button>
            </Box>
            <Typography variant="caption" sx={{ mt: 1, display: 'block', fontSize: '0.7rem' }}>
                Try: Click node → Press Delete key
            </Typography>
        </Box>
    );
};

export default DeleteTestHelper;
