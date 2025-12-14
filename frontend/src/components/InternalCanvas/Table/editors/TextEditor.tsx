import React, { useState, useRef, useEffect } from 'react';
import { TextField } from '@mui/material';

interface TextEditorProps {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  onCancel: () => void;
}

const TextEditor: React.FC<TextEditorProps> = ({ value, onChange, onBlur, onCancel }) => {
  const [localValue, setLocalValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onChange(localValue);
      onBlur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <TextField
      inputRef={inputRef}
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={() => {
        onChange(localValue);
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

export default TextEditor;

