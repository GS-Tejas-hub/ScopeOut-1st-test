import React, { useState, useRef, useEffect } from 'react';
import { TextField } from '@mui/material';

interface NumberEditorProps {
  value: number | null;
  onChange: (value: number | null) => void;
  onBlur: () => void;
  onCancel: () => void;
}

const NumberEditor: React.FC<NumberEditorProps> = ({ value, onChange, onBlur, onCancel }) => {
  const [localValue, setLocalValue] = useState<string>(value?.toString() || '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const numValue = localValue === '' ? null : parseFloat(localValue);
      onChange(isNaN(numValue as number) ? null : numValue);
      onBlur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Allow empty, numbers, and one decimal point
    if (val === '' || /^-?\d*\.?\d*$/.test(val)) {
      setLocalValue(val);
    }
  };

  return (
    <TextField
      inputRef={inputRef}
      type="text"
      value={localValue}
      onChange={handleChange}
      onBlur={() => {
        const numValue = localValue === '' ? null : parseFloat(localValue);
        onChange(isNaN(numValue as number) ? null : numValue);
        onBlur();
      }}
      onKeyDown={handleKeyDown}
      variant="standard"
      size="small"
      sx={{
        width: '100%',
        '& .MuiInputBase-root': {
          fontSize: '14px',
          padding: '4px 8px',
        },
        '& .MuiInputBase-input': {
          padding: 0,
          textAlign: 'right',
        },
        '& .MuiInput-underline:before': {
          borderBottom: 'none',
        },
        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
          borderBottom: 'none',
        },
        '& .MuiInput-underline:after': {
          borderBottom: 'none',
        },
      }}
    />
  );
};

export default NumberEditor;

