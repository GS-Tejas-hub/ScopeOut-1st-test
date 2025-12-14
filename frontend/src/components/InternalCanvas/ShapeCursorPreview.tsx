import React from 'react';
import { Box } from '@mui/material';

interface ShapeCursorPreviewProps {
    shapeType: 'rectangle' | 'ellipse' | 'triangle' | 'star' | 'arrow' | 'line';
    isVisible: boolean;
    x: number;
    y: number;
    width?: number;
    height?: number;
}

const ShapeCursorPreview: React.FC<ShapeCursorPreviewProps> = ({
    shapeType,
    isVisible,
    x,
    y,
    width = 120,
    height = 80
}) => {
    if (!isVisible) return null;

    const renderShape = () => {
        const commonProps = {
            width: width,
            height: height,
            fill: 'none',
            stroke: '#22C55E', // Green theme color
            strokeWidth: 2,
            strokeDasharray: '5,5',
            opacity: 0.8
        };

        switch (shapeType) {
            case 'rectangle':
                return <rect x="0" y="0" {...commonProps} />;

            case 'ellipse':
                return <ellipse cx={width / 2} cy={height / 2} rx={width / 2} ry={height / 2} {...commonProps} />;

            case 'triangle':
                return <polygon points={`${width / 2},0 0,${height} ${width},${height}`} {...commonProps} />;

            case 'star':
                const centerX = width / 2;
                const centerY = height / 2;
                const outerRadius = Math.min(width, height) / 2;
                const innerRadius = outerRadius * 0.4;
                const points = [];
                for (let i = 0; i < 10; i++) {
                    const angle = (i * Math.PI) / 5;
                    const radius = i % 2 === 0 ? outerRadius : innerRadius;
                    const x = centerX + radius * Math.cos(angle - Math.PI / 2);
                    const y = centerY + radius * Math.sin(angle - Math.PI / 2);
                    points.push(`${x},${y}`);
                }
                return <polygon points={points.join(' ')} {...commonProps} />;

            case 'arrow':
                return (
                    <g>
                        <polygon points={`0,${height / 2} ${width * 0.7},${height / 2} ${width * 0.7},${height * 0.3} ${width},${height / 2} ${width * 0.7},${height * 0.7} ${width * 0.7},${height / 2}`} {...commonProps} />
                    </g>
                );

            case 'line':
                return <line x1="0" y1={height / 2} x2={width} y2={height / 2} {...commonProps} />;

            default:
                return <rect x="0" y="0" {...commonProps} />;
        }
    };

    return (
        <Box
            sx={{
                position: 'fixed',
                left: x - width / 2,
                top: y - height / 2,
                width: width,
                height: height,
                pointerEvents: 'none',
                zIndex: 9999,
                transform: 'translate(-50%, -50%)'
            }}
        >
            <svg
                width={width}
                height={height}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    zIndex: 1
                }}
            >
                {renderShape()}
            </svg>
        </Box>
    );
};

export default ShapeCursorPreview;
