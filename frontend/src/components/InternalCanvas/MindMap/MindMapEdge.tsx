import React, { useState } from 'react';
import { EdgeProps, getBezierPath, EdgeLabelRenderer } from '@xyflow/react';
import { Box } from '@mui/material';

/**
 * MindMapEdge Component
 * 
 * Custom edge component for mind map connections.
 * Features:
 * - Smooth curved paths using Bezier curves
 * - Animated flow effect
 * - Hover state with delete button
 * - Clean, modern styling matching Miro's aesthetic
 */
interface MindMapEdgeProps extends EdgeProps {
    setEdges?: React.Dispatch<React.SetStateAction<any[]>>;
}

const MindMapEdge: React.FC<MindMapEdgeProps> = ({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    animated = false,
    style,
    setEdges,
}) => {
    const [isHovered, setIsHovered] = useState(false);

    /**
     * Generate Bezier curve path for the edge
     * This creates a smooth curved path using cubic Bezier curves
     */
    const [edgePath, labelX, labelY] = getBezierPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
        sourcePosition,
        targetPosition,
    });


    return (
        <>
            <defs>
                {/* Gradient for the edge stroke */}
                <linearGradient id={`mindmap-gradient-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2B776E" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#2B776E" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#2B776E" stopOpacity="0.8" />
                </linearGradient>
                
                {/* Animated dash pattern for animated edges */}
                {animated && (
                    <style>
                        {`
                            @keyframes dash {
                                to {
                                    stroke-dashoffset: -20;
                                }
                            }
                            .animated-edge-${id} {
                                animation: dash 1s linear infinite;
                            }
                        `}
                    </style>
                )}
            </defs>

            {/* Main edge path */}
            <path
                id={id}
                d={edgePath}
                stroke={`url(#mindmap-gradient-${id})`}
                strokeWidth={style?.strokeWidth || 2}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={style?.strokeDasharray ?? (animated ? '5,5' : 'none')}
                className={animated ? `animated-edge-${id}` : ''}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                style={{
                    cursor: 'pointer',
                    transition: 'stroke-width 0.2s ease-in-out',
                    strokeWidth: isHovered ? 3 : (style?.strokeWidth || 2),
                    ...style,
                }}
            />

            {/* Delete button on hover */}
            <EdgeLabelRenderer>
                {isHovered && setEdges && (
                    <Box
                        onClick={(e) => {
                            e.stopPropagation();
                            setEdges((edges: any[]) => edges.filter((e) => e.id !== id));
                        }}
                        sx={{
                            position: 'absolute',
                            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
                            pointerEvents: 'all',
                            zIndex: 1000,
                            background: 'white',
                            border: '1px solid #2B776E',
                            borderRadius: '50%',
                            width: '24px',
                            height: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                            opacity: isHovered ? 1 : 0,
                            transition: 'opacity 0.2s ease-in-out, transform 0.2s ease-in-out',
                            '&:hover': {
                                transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px) scale(1.1)`,
                                background: '#f5f5f5',
                            },
                        }}
                        className="nodrag nopan"
                    >
                        <span
                            style={{
                                color: '#2B776E',
                                fontSize: '14px',
                                fontWeight: 'bold',
                                lineHeight: 1,
                            }}
                        >
                            ×
                        </span>
                    </Box>
                )}
            </EdgeLabelRenderer>
        </>
    );
};

export default MindMapEdge;

