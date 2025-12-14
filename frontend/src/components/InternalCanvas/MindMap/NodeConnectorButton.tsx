import React, { useCallback } from 'react';
import { Box } from '@mui/material';
import rightConnectorSvg from '../../../assets/internal-canvas/rightConnector.svg';
import addMoreRightConnector from '../../../assets/internal-canvas/addMoreRightConnector.svg';

/**
 * NodeConnectorButton Component
 * 
 * Displays a connector button at a specific direction (top, right, bottom, left)
 * on a mind map node. Uses the rightConnector SVG and rotates it based on direction.
 * 
 * @param direction - The direction where the connector should appear
 * @param onClick - Callback function when connector is clicked
 * @param nodeId - ID of the node this connector belongs to
 */
interface NodeConnectorButtonProps {
    direction: 'top' | 'right' | 'bottom' | 'left';
    onClick: (direction: 'top' | 'right' | 'bottom' | 'left') => void;
    variant?: 'add' | 'addMore';
}

const NodeConnectorButton: React.FC<NodeConnectorButtonProps> = ({
    direction,
    onClick,
    variant = 'add',
}) => {
    /**
     * Calculate rotation angle based on direction
     * - Top: -90deg (rotate counter-clockwise)
     * - Right: 0deg (default, no rotation)
     * - Bottom: 90deg (rotate clockwise)
     * - Left: 180deg (rotate 180 degrees)
     */
    const getRotation = () => {
        switch (direction) {
            case 'top':
                return '-90deg';
            case 'right':
                return '0deg';
            case 'bottom':
                return '90deg';
            case 'left':
                return '180deg';
            default:
                return '0deg';
        }
    };

    /**
     * Calculate position offset for each direction
     * Positions the button at the edge of the node in the specified direction
     */
const getPosition = () => {
        // distance outside the node border (px)
        const gap = 30; // 10–20px is suitable; choose 14px
        const offset = -(16 + gap); // 16 = radius of 32px button
        switch (direction) {
            case 'top':
                return {
                    top: offset,
                    left: '50%',
                    transform: 'translateX(-50%)',
                };
            case 'right':
                return {
                    top: '50%',
                    right: offset,
                    transform: 'translateY(-50%)',
                };
            case 'bottom':
                return {
                    bottom: offset,
                    left: '50%',
                    transform: 'translateX(-50%)',
                };
            case 'left':
                return {
                    top: '50%',
                    left: offset,
                    transform: 'translateY(-50%)',
                };
            default:
                return {};
        }
    };

    const handleClick = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onClick(direction);
    }, [onClick, direction]);

    return (
        <Box
            onClick={handleClick}
            sx={{
                position: 'absolute',
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: '#fff',
                border: '1px solid #E5E7EB',
                cursor: 'pointer',
                zIndex: 1000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
                // Important: do NOT override transform on hover; keep fixed position
                ...getPosition(),
            }}
            className="nodrag nopan"
        >
            <img
                src={variant === 'addMore' ? addMoreRightConnector : rightConnectorSvg}
                alt={`Connect ${direction}`}
                style={{
                    width: 20,
                    height: 20,
                    transform: `rotate(${getRotation()})`,
                }}
            />
        </Box>
    );
};

export default NodeConnectorButton;

