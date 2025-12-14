// CustomEdge.tsx
import {
  EdgeLabelRenderer,
  getSmoothStepPath,
  EdgeProps,
} from '@xyflow/react';
import { useState } from 'react';

interface CustomEdgeProps extends EdgeProps {
  setEdges: React.Dispatch<React.SetStateAction<any[]>>;
}

const CustomEdge: React.FC<CustomEdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  setEdges,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  // Calculate control points for a more curved path
  const distance = Math.sqrt(Math.pow(targetX - sourceX, 2) + Math.pow(targetY - sourceY, 2));
  const curvature = Math.min(distance * 0.3, 100);

  const controlX1 = sourceX + curvature;
  const controlY1 = sourceY;
  const controlX2 = targetX - curvature;
  const controlY2 = targetY;

  const curvedPath = `M ${sourceX} ${sourceY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${targetX} ${targetY}`;

  return (
    <>
      <defs>
        <linearGradient id={`gradient-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2B776E" stopOpacity="1" />
          <stop offset="50%" stopColor="#2B776E" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#2B776E" stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Main curved path with gradient */}
      <path
        id={id}
        d={curvedPath}
        stroke={`url(#gradient-${id})`}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeDasharray="none"
        strokeDashoffset="0"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          cursor: 'pointer',
          strokeDasharray: 'none !important',
        }}
      />


      <EdgeLabelRenderer>
        {isHovered && (
          <button
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'all',
              zIndex: 1000,
              background: 'white',
              border: '1px solid #2B776E',
              padding: '4px 8px',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#2B776E',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              opacity: isHovered ? 1 : 0,
              transition: 'opacity 0.2s ease-in-out',
            }}
            className="nodrag nopan"
            onClick={() => {
              console.log("deleting edge:", id);
              setEdges((edges) => edges.filter((e) => e.id !== id));
            }}
          >
            ✕
          </button>
        )}
      </EdgeLabelRenderer>
    </>
  );
};

export default CustomEdge;
