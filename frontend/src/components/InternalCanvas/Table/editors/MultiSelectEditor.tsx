import React, { useState, useRef, useEffect } from 'react';
import { Box, Chip, Popper, Paper, ClickAwayListener, TextField, Button, IconButton } from '@mui/material';
import { Delete as DeleteIcon, DragIndicator, Add, Close } from '@mui/icons-material';

interface MultiSelectEditorProps {
  value: string[];
  options: string[];
  onChange: (value: string[]) => void;
  onBlur: () => void;
  onCancel: () => void;
  onOptionsChange?: (options: string[]) => void;
}

const MultiSelectEditor: React.FC<MultiSelectEditorProps> = ({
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
  const [selectedValues, setSelectedValues] = useState<string[]>(value || []);
  const anchorRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setSelectedValues(value || []);
  }, [value]);

  useEffect(() => {
    if (anchorRef.current) {
      setAnchorEl(anchorRef.current);
    }
  }, []);

  const handleToggleOption = (option: string) => {
    const updated = selectedValues.includes(option)
      ? selectedValues.filter((v) => v !== option)
      : [...selectedValues, option];
    setSelectedValues(updated);
    onChange(updated);
  };

  const handleRemoveChip = (option: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = selectedValues.filter((v) => v !== option);
    setSelectedValues(updated);
    onChange(updated);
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
    const deletedOption = editingOptions[index];
    const updated = editingOptions.filter((_, i) => i !== index);
    setEditingOptions(updated);
    if (onOptionsChange) {
      onOptionsChange(updated);
    }
    if (selectedValues.includes(deletedOption)) {
      const updatedSelected = selectedValues.filter((v) => v !== deletedOption);
      setSelectedValues(updatedSelected);
      onChange(updatedSelected);
    }
  };

  const handleUpdateOption = (index: number, newValue: string) => {
    const oldValue = editingOptions[index];
    const updated = [...editingOptions];
    updated[index] = newValue;
    setEditingOptions(updated);
    if (onOptionsChange) {
      onOptionsChange(updated);
    }
    if (selectedValues.includes(oldValue)) {
      const updatedSelected = selectedValues.map((v) => (v === oldValue ? newValue : v));
      setSelectedValues(updatedSelected);
      onChange(updatedSelected);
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
          minHeight: '32px',
          padding: '4px 8px',
          cursor: 'pointer',
          fontSize: '14px',
          border: '1px solid transparent',
          borderRadius: '4px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 0.5,
          alignItems: 'center',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
          },
        }}
      >
        {selectedValues.length === 0 ? (
          <span style={{ color: '#999' }}>Select...</span>
        ) : (
          selectedValues.map((val) => (
            <Chip
              key={val}
              label={val}
              size="small"
              onDelete={(e) => handleRemoveChip(val, e)}
              deleteIcon={<Close sx={{ fontSize: '16px !important' }} />}
              sx={{
                height: '24px',
                fontSize: '12px',
                backgroundColor: '#e3f2fd',
                '& .MuiChip-deleteIcon': {
                  fontSize: '16px',
                },
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ))
        )}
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
                    <Box
                      key={index}
                      onClick={() => handleToggleOption(option)}
                      sx={{
                        padding: '8px 12px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        backgroundColor: selectedValues.includes(option) ? 'rgba(43, 119, 110, 0.1)' : 'transparent',
                        '&:hover': {
                          backgroundColor: selectedValues.includes(option)
                            ? 'rgba(43, 119, 110, 0.15)'
                            : 'rgba(0, 0, 0, 0.04)',
                        },
                      }}
                    >
                      <Box
                        sx={{
                          width: 16,
                          height: 16,
                          border: '1px solid #999',
                          borderRadius: '3px',
                          backgroundColor: selectedValues.includes(option) ? '#2B776E' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '12px',
                        }}
                      >
                        {selectedValues.includes(option) && '✓'}
                      </Box>
                      {option}
                    </Box>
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

export default MultiSelectEditor;

