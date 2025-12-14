import React, { useEffect } from 'react';
import {
    IconButton,
    Paper,
    Typography,
    Divider,
    Tooltip,
} from '@mui/material';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import Hands from '../../assets/bottomicons/hands.svg';
import Pointer from '../../assets/bottomicons/pointer.svg';
import { useReactFlow, useStore } from '@xyflow/react';
import { useUser } from '../../context/UserContext';

interface BottomControlsProps {
    isLiabraryOpen: boolean;
    isAssistantOpen: boolean
}
const BottomControls = ({ isLiabraryOpen, isAssistantOpen }: BottomControlsProps) => {
    const { setIsDraggable, setIsSelectionMode } = useUser();

    useEffect(() => {
        console.log("BottomControls", isLiabraryOpen, isAssistantOpen)
    }, [isLiabraryOpen, isAssistantOpen])

    const reactFlow = useReactFlow();

    // This hook will keep zoomLevel in sync with actual viewport zoom
    const { transform } = useStore((state) => ({
        transform: state.transform
    }));
    const zoom = transform[2]; // [x, y, zoom] -> index 2
    const zoomLevel = Number((zoom * 100).toFixed(2)); // convert to percentage

    const handleZoomIn = () => {
        if (zoomLevel < 200) reactFlow.zoomIn();
    };

    const handleZoomOut = () => {
        // Always allow zooming out to 0
        if (zoom <= 0.05) {
            reactFlow.setViewport({ x: transform[0], y: transform[1], zoom: 0 });
        } else {
            // Use smaller zoom steps when we're at lower zoom levels
            const step = zoom < 0.1 ? 0.01 : 0.05;
            const targetZoom = Math.max(0, zoom - step);
            reactFlow.setViewport({ x: transform[0], y: transform[1], zoom: targetZoom });
        }
    }; return (
        <Paper
            elevation={2}
            sx={{
                position: 'absolute',
                bottom: 16,
                left: isLiabraryOpen && isAssistantOpen ? 364 : 16,
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                padding: '4px 12px',
                borderRadius: '6px',
                backgroundColor: '#fff',
                height: '56px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            }}
        >
            <Tooltip title="Select Tool">
                <IconButton size="medium" onClick={() => setIsSelectionMode(true)}>
                    <img
                        src={Pointer}
                        alt="Pointer Tool"
                        width="40"
                        height="40"
                    />
                </IconButton>
            </Tooltip>

            <Tooltip title="Pan Tool">
                <IconButton size="medium" onClick={() => setIsSelectionMode(false)}>
                    <img
                        src={Hands}
                        alt="Hand Tool"
                        width="40"
                        height="40"
                    />
                </IconButton>
            </Tooltip>

            <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />

            <Tooltip title="Zoom Out">
                <IconButton
                    size="small"
                    onClick={handleZoomOut}
                    disabled={zoomLevel <= 0}
                >
                    <ZoomOutIcon fontSize="small" />
                </IconButton>
            </Tooltip>

            <Typography
                variant="body2"
                sx={{ mx: 1, minWidth: '40px', textAlign: 'center' }}
            >
                {zoomLevel}%
            </Typography>

            <Tooltip title="Zoom In">
                <IconButton
                    size="small"
                    onClick={handleZoomIn}
                    disabled={zoomLevel >= 200}
                >
                    <ZoomInIcon fontSize="small" />
                </IconButton>
            </Tooltip>
        </Paper>
    );
};

export default BottomControls;
