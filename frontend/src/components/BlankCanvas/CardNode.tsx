// CardNode.tsx
import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import { Delete } from '@mui/icons-material';
import { Box } from '@mui/material';

const CardNode: React.FC<NodeProps<any>> = ({ data, id }) => {
  console.log('CardNode rendered with data:', data);
  return (
    <>
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        style={{
          background: '#666',
          width: 8,
          height: 8,
          border: '2px solid white'
        }}
        isConnectable={true}
      />

      <Handle
        type="target"
        position={Position.Left}
        id="left"
        style={{
          background: '#666',
          width: 8,
          height: 8,
          border: '2px solid white'
        }}
        isConnectable={true}
      />

      <Handle
        type="source"
        position={Position.Right}
        id="right"
        style={{
          background: '#666',
          width: 8,
          height: 8,
          border: '2px solid white'
        }}
        isConnectable={true}
      />


      <Card
        sx={{
          width: 250,
          height: 280,
          borderRadius: 2,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e5e5e5',
          position: 'relative',
          backgroundColor: 'white',
          display: 'flex',
          flexDirection: 'column',
          '&:hover': {
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          },
          transition: 'box-shadow 0.2s ease-in-out'
        }}
      >

        {/* Header Section */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 16px',
            backgroundColor: '#f5f5f5',
            borderRadius: '8px',
            margin: '16px 8px',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Typography
              sx={{
                fontSize: '0.75rem',
                fontWeight: 500,
                color: '#1a1a1a',
                lineHeight: 1,
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {data.title}
            </Typography>

            <Typography
              sx={{
                fontSize: '0.75rem',
                fontWeight: 400,
                color: '#666',
                lineHeight: 1,
                fontFamily: 'Inter, sans-serif',
              }}
            >
              •
            </Typography>

            <Typography
              sx={{
                fontSize: '0.75rem',
                fontWeight: 400,
                color: '#666',
                lineHeight: 1,
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {data.blockData.category}
            </Typography>
          </Box>

          {/* Close button */}
          <IconButton
            size="small"
            sx={{
              width: 14,
              height: 14,
              color: '#666',
              padding: '2px',
              '&:hover': {
                backgroundColor: 'rgba(255, 0, 0, 0.1)',
                color: '#d32f2f'
              }
            }}
            onClick={() => data.onDelete(id)}
          >
            <Delete fontSize="small" sx={{
              width: 14,
              height: 14,
            }} />
          </IconButton>
        </Box>

        {/* Content Section */}
        <Box sx={{
          padding: '12px 16px',
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column'
        }}>
          <Typography
            variant="body2"
            sx={{
              color: '#666',
              fontSize: '0.875rem',
              lineHeight: 1.4,
              marginBottom: '16px'
            }}
          >
            {data.description}
          </Typography>

          {/* Placeholder content lines to match wireframe */}
          <Box sx={{ marginTop: 'auto' }}>
            <Box sx={{
              height: '8px',
              backgroundColor: '#f5f5f5',
              borderRadius: '4px',
              marginBottom: '8px',
              width: '100%'
            }} />
            <Box sx={{
              height: '8px',
              backgroundColor: '#f5f5f5',
              borderRadius: '4px',
              marginBottom: '8px',
              width: '80%'
            }} />
            <Box sx={{
              height: '8px',
              backgroundColor: '#f5f5f5',
              borderRadius: '4px',
              marginBottom: '16px',
              width: '60%'
            }} />
          </Box>
        </Box>

        {/* Bottom Action Section */}
        <Box sx={{
          padding: '12px 16px',
          borderTop: '1px solid #f0f0f0',
          backgroundColor: '#fafafa'
        }}>
          <Box sx={{
            height: '32px',
            backgroundColor: '#ffd700',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Typography sx={{
              fontSize: '0.875rem',
              fontWeight: 500,
              color: '#333'
            }}>
              Action
            </Typography>
          </Box>
        </Box>
      </Card>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: '#666',
          width: 8,
          height: 8,
          border: '2px solid white'
        }}
        isConnectable={true}
      />
    </>
  );
};

export default memo(CardNode);