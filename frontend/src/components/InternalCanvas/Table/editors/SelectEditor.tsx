import React, { useState, useRef, useEffect } from 'react';
import { Box, Menu, MenuItem, IconButton, TextField, Button, Popper, Paper, ClickAwayListener } from '@mui/material';
import { Delete as DeleteIcon, DragIndicator, Add } from '@mui/icons-material';

interface SelectEditorProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  onBlur: () => void;
  onCancel: () => void;
  onOptionsChange?: (options: string[]) => void;
}

const SelectEditor: React.FC<SelectEditorProps> = ({
  value,
  options,
  onChange,
  onBlur,
  onCancel,
  onOptionsChange,
}) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [isEditingOptions, setIsEditingOptions] = useState(false);
  const [editingOptions, setEditingOptions] = useState<string[]>(options);
  const [localValue, setLocalValue] = useState(value);
  const anchorRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (anchorRef.current) {
      setAnchorEl(anchorRef.current);
    }
  }, []);

  const handleOptionClick = (option: string) => {
    setLocalValue(option);
    onChange(option);
    setAnchorEl(null);
    onBlur();
  };

  const handleAddOption = () => {
    const newOption = `Option ${editingOptions.length + 1}`;
    const updated = [...editingOptions, newOption];
    setEditingOptions(updated);
    if (onOptionsChange) {
      onOptionsChange(updated);
    }
  };

  const handleDeleteOption = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = editingOptions.filter((_, i) => i !== index);
    setEditingOptions(updated);
    if (onOptionsChange) {
      onOptionsChange(updated);
    }
    if (localValue === editingOptions[index]) {
      setLocalValue('');
      onChange('');
    }
  };

  const handleUpdateOption = (index: number, newValue: string) => {
    const updated = [...editingOptions];
    updated[index] = newValue;
    setEditingOptions(updated);
    if (onOptionsChange) {
      onOptionsChange(updated);
    }
    if (localValue === editingOptions[index]) {
      setLocalValue(newValue);
      onChange(newValue);
    }
  };

  return (
    <>
      <Box
        ref={anchorRef}
        onClick={(e) => {
          e.stopPropagation();
          setIsEditingOptions(false);
          setAnchorEl(anchorRef.current);
        }}
        sx={{
          width: '100%',
          padding: '4px 8px',
          cursor: 'pointer',
          fontSize: '14px',
          border: '1px solid transparent',
          borderRadius: '4px',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
          },
        }}
      >
        {localValue || 'Select...'}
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
                setAnchorEl(null);
                setIsEditingOptions(false);
                onBlur();
              }
            }}
          >
            <Paper
              sx={{
                minWidth: 200,
                maxHeight: 300,
                overflow: 'auto',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                border: '1px solid #e4e4e4',
                borderRadius: '8px',
              }}
            >
              {!isEditingOptions ? (
                <>
                  {editingOptions.map((option, index) => (
                    <MenuItem
                      key={index}
                      onClick={() => handleOptionClick(option)}
                      sx={{
                        fontSize: '14px',
                        padding: '8px 12px',
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.04)',
                        },
                      }}
                    >
                      {option}
                    </MenuItem>
                  ))}
                  <Box sx={{ borderTop: '1px solid #e4e4e4', padding: '8px' }}>
                    <Button
                      size="small"
                      startIcon={<Add />}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsEditingOptions(true);
                      }}
                      sx={{ fontSize: '12px', textTransform: 'none' }}
                    >
                      Manage options
                    </Button>
                  </Box>
                </>
              ) : (
                <Box sx={{ padding: '12px' }}>
                  {editingOptions.map((option, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 1 }}>
                      <DragIndicator sx={{ color: '#999', fontSize: '18px', cursor: 'grab' }} />
                      <TextField
                        value={option}
                        onChange={(e) => handleUpdateOption(index, e.target.value)}
                        size="small"
                        sx={{
                          flex: 1,
                          '& .MuiInputBase-root': {
                            fontSize: '14px',
                          },
                        }}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <IconButton
                        size="small"
                        onClick={(e) => handleDeleteOption(index, e)}
                        sx={{ color: '#999' }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ))}
                  <Box sx={{ display: 'flex', gap: 1, marginTop: 2 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Add />}
                      onClick={handleAddOption}
                      sx={{ fontSize: '12px', textTransform: 'none' }}
                    >
                      Add another
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => {
                        setIsEditingOptions(false);
                        if (onOptionsChange) {
                          onOptionsChange(editingOptions);
                        }
                      }}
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
                </Box>
              )}
            </Paper>
          </ClickAwayListener>
        </Popper>
      )}
    </>
  );
};

export default SelectEditor;

