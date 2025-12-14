import React, { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';

const ShapeToolTest: React.FC = () => {
    const [isShapeToolActive, setIsShapeToolActive] = useState(false);
    const [selectedShapeType, setSelectedShapeType] = useState<'rectangle' | 'ellipse' | 'triangle' | 'star' | 'arrow' | 'line'>('rectangle');

    const handleShapeToolClick = (shapeType: 'rectangle' | 'ellipse' | 'triangle' | 'star' | 'arrow' | 'line') => {
        console.log('Shape tool clicked:', shapeType);
        setSelectedShapeType(shapeType);
        setIsShapeToolActive(true);
    };

    const handleCanvasClick = (event: React.MouseEvent) => {
        console.log('Canvas clicked - isShapeToolActive:', isShapeToolActive);
        if (isShapeToolActive) {
            console.log('Creating shape:', selectedShapeType);
            alert(`Shape ${selectedShapeType} would be created at (${event.clientX}, ${event.clientY})`);
            setIsShapeToolActive(false);
        }
    };

    return (
        <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
                Shape Tool Test
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Button
                    variant={selectedShapeType === 'rectangle' ? 'contained' : 'outlined'}
                    onClick={() => handleShapeToolClick('rectangle')}
                >
                    Rectangle
                </Button>
                <Button
                    variant={selectedShapeType === 'ellipse' ? 'contained' : 'outlined'}
                    onClick={() => handleShapeToolClick('ellipse')}
                >
                    Ellipse
                </Button>
                <Button
                    variant={selectedShapeType === 'triangle' ? 'contained' : 'outlined'}
                    onClick={() => handleShapeToolClick('triangle')}
                >
                    Triangle
                </Button>
            </Box>
            <Box
                sx={{
                    width: 400,
                    height: 300,
                    border: '2px dashed #ccc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: isShapeToolActive ? 'crosshair' : 'default',
                    backgroundColor: isShapeToolActive ? '#f0f8ff' : 'white'
                }}
                onClick={handleCanvasClick}
            >
                <Typography>
                    {isShapeToolActive
                        ? `Click to place ${selectedShapeType}`
                        : 'Select a shape tool above, then click here'
                    }
                </Typography>
            </Box>
        </Box>
    );
};

export default ShapeToolTest;
