import React from 'react';
import { Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import { ColumnType, COLUMN_TYPE_CONFIG } from './types';

interface ColumnTypeMenuProps {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  onSelectType: (type: ColumnType) => void;
}

const ColumnTypeMenu: React.FC<ColumnTypeMenuProps> = ({ anchorEl, onClose, onSelectType }) => {
  const handleSelect = (type: ColumnType) => {
    onSelectType(type);
    onClose();
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'left',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'left',
      }}
      sx={{
        '& .MuiPaper-root': {
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          border: '1px solid #e4e4e4',
          borderRadius: '8px',
          minWidth: 180,
        },
      }}
    >
      {Object.entries(COLUMN_TYPE_CONFIG).map(([type, config]) => (
        <MenuItem
          key={type}
          onClick={() => handleSelect(type as ColumnType)}
          sx={{
            fontSize: '14px',
            padding: '8px 16px',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 32, fontSize: '16px' }}>{config.icon}</ListItemIcon>
          <ListItemText primary={config.label} />
        </MenuItem>
      ))}
    </Menu>
  );
};

export default ColumnTypeMenu;

