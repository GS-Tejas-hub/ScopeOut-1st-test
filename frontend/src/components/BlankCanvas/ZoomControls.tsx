import React from 'react';
import { Paper, IconButton, Typography } from '@mui/material';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';

const ZoomControls = () => {
    // Add state and handlers for zoom functionality later if needed
    const [zoomLevel, setZoomLevel] = React.useState(100);

    const handleZoomIn = () => {
        setZoomLevel(prev => Math.min(prev + 10, 200));
    };

    const handleZoomOut = () => {
        setZoomLevel(prev => Math.max(prev - 10, 20));
    };

    return (
        <Paper
            elevation={2}
            sx={{
                position: 'absolute',
                bottom: 16,
                left: 16,
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                padding: '2px 8px',
                borderRadius: '20px',
                backgroundColor: '#fff'
            }}
        >
            <IconButton size="small" onClick={handleZoomOut} disabled={zoomLevel <= 20}>
                <ZoomOutIcon fontSize="small" />
            </IconButton>
            <Typography variant="body2" sx={{ mx: 1, minWidth: '30px', textAlign: 'center' }}>
                {zoomLevel}%
            </Typography>
            <IconButton size="small" onClick={handleZoomIn} disabled={zoomLevel >= 200}>
                <ZoomInIcon fontSize="small" />
            </IconButton>
        </Paper>
    );
};

export default ZoomControls;