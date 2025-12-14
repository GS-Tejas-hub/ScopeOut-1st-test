import React, { useState, useRef, useEffect } from 'react';
import { Box, Popper, Paper, ClickAwayListener, TextField, Button, IconButton } from '@mui/material';
import { Delete as DeleteIcon, Link as LinkIcon } from '@mui/icons-material';

interface LinkValue {
  url: string;
  text: string;
}

interface LinkEditorProps {
  value: LinkValue | null;
  onChange: (value: LinkValue | null) => void;
  onBlur: () => void;
  onCancel: () => void;
}

const LinkEditor: React.FC<LinkEditorProps> = ({ value, onChange, onBlur, onCancel }) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [localValue, setLocalValue] = useState<LinkValue>(value || { url: '', text: '' });
  const anchorRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (anchorRef.current) {
      setAnchorEl(anchorRef.current);
    }
  }, []);

  const handleSave = () => {
    if (localValue.url.trim()) {
      onChange(localValue);
    } else {
      onChange(null);
    }
    setAnchorEl(null);
    setTimeout(() => onBlur(), 100);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setLocalValue({ url: '', text: '' });
    setAnchorEl(null);
    setTimeout(() => onBlur(), 100);
  };

  const displayText = value?.text || value?.url || 'Add url here';

  return (
    <>
      <Box
        ref={anchorRef}
        onClick={(e) => {
          e.stopPropagation();
          setAnchorEl(anchorRef.current);
        }}
        sx={{
          width: '100%',
          padding: '4px 8px',
          cursor: 'pointer',
          fontSize: '14px',
          border: '1px solid transparent',
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
          },
        }}
      >
        <LinkIcon sx={{ fontSize: '16px', color: value ? '#2B776E' : '#999' }} />
        <span style={{ color: value ? '#333' : '#999' }}>{displayText}</span>
      </Box>
      {anchorEl && (
        <Popper
          open={true}
          anchorEl={anchorEl}
          placement="bottom-start"
          style={{ zIndex: 10000 }}
          onClick={(e) => e.stopPropagation()}
        >
          <ClickAwayListener
            onClickAway={(e) => {
              if (!(e.target as HTMLElement).closest('.MuiPopper-root')) {
                handleSave();
              }
            }}
          >
            <Paper
              sx={{
                minWidth: 280,
                padding: 2,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                border: '1px solid #e4e4e4',
                borderRadius: '8px',
              }}
            >
              <Box sx={{ marginBottom: 2 }}>
                <TextField
                  autoFocus
                  placeholder="Add url here"
                  value={localValue.url}
                  onChange={(e) => setLocalValue({ ...localValue, url: e.target.value })}
                  size="small"
                  fullWidth
                  onClick={(e) => e.stopPropagation()}
                  sx={{
                    marginBottom: 1,
                    '& .MuiInputBase-root': {
                      fontSize: '14px',
                    },
                  }}
                  InputProps={{
                    endAdornment: value && (
                      <IconButton size="small" onClick={handleDelete} sx={{ padding: '4px' }}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    ),
                  }}
                />
                <TextField
                  placeholder="Text"
                  value={localValue.text}
                  onChange={(e) => setLocalValue({ ...localValue, text: e.target.value })}
                  size="small"
                  fullWidth
                  onClick={(e) => e.stopPropagation()}
                  sx={{
                    '& .MuiInputBase-root': {
                      fontSize: '14px',
                    },
                  }}
                />
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    setLocalValue({ url: '', text: '' });
                    setAnchorEl(null);
                    onChange(null);
                    setTimeout(() => onBlur(), 100);
                  }}
                  sx={{ fontSize: '12px', textTransform: 'none' }}
                >
                  Cancel
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  onClick={handleSave}
                  sx={{
                    fontSize: '12px',
                    textTransform: 'none',
                    backgroundColor: '#2B776E',
                    '&:hover': {
                      backgroundColor: '#23665e',
                    },
                  }}
                >
                  Done
                </Button>
              </Box>
            </Paper>
          </ClickAwayListener>
        </Popper>
      )}
    </>
  );
};

export default LinkEditor;

