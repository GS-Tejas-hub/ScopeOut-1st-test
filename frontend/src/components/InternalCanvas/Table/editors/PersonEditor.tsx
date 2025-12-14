import React, { useState, useRef, useEffect } from 'react';
import { Box, Popper, Paper, ClickAwayListener, TextField, Avatar, Typography, ListItem, ListItemAvatar, ListItemText } from '@mui/material';
import { Person as PersonIcon } from '@mui/icons-material';
import { Person } from '../types';

// Fake person list
const FAKE_PEOPLE: Person[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', avatar: undefined },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', avatar: undefined },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', avatar: undefined },
  { id: '4', name: 'Alice Williams', email: 'alice@example.com', avatar: undefined },
  { id: '5', name: 'Charlie Brown', email: 'charlie@example.com', avatar: undefined },
];

interface PersonEditorProps {
  value: Person | null;
  onChange: (value: Person | null) => void;
  onBlur: () => void;
  onCancel: () => void;
}

const PersonEditor: React.FC<PersonEditorProps> = ({ value, onChange, onBlur, onCancel }) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const anchorRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (anchorRef.current) {
      setAnchorEl(anchorRef.current);
    }
  }, []);

  const filteredPeople = FAKE_PEOPLE.filter(
    (person) =>
      person.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePersonClick = (person: Person) => {
    onChange(person);
    setAnchorEl(null);
    setTimeout(() => onBlur(), 100);
  };

  const handleClear = () => {
    onChange(null);
    setAnchorEl(null);
    setTimeout(() => onBlur(), 100);
  };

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
        {value ? (
          <>
            <Avatar sx={{ width: 20, height: 20, fontSize: '12px', bgcolor: '#2B776E' }}>
              {value.name.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography sx={{ fontSize: '14px', lineHeight: 1.2 }}>{value.name}</Typography>
              <Typography sx={{ fontSize: '12px', color: '#999', lineHeight: 1.2 }}>
                {value.email}
              </Typography>
            </Box>
          </>
        ) : (
          <>
            <PersonIcon sx={{ fontSize: '16px', color: '#999' }} />
            <span style={{ color: '#999' }}>Select person...</span>
          </>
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
                onBlur();
              }
            }}
          >
            <Paper
              sx={{
                minWidth: 280,
                maxHeight: 300,
                overflow: 'auto',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                border: '1px solid #e4e4e4',
                borderRadius: '8px',
              }}
            >
              <Box sx={{ padding: 2, borderBottom: '1px solid #e4e4e4' }}>
                <TextField
                  autoFocus
                  placeholder="Search people..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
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
              <Box>
                {filteredPeople.length === 0 ? (
                  <Box sx={{ padding: 2, textAlign: 'center', color: '#999', fontSize: '14px' }}>
                    No people found
                  </Box>
                ) : (
                  filteredPeople.map((person) => (
                    <ListItem
                      key={person.id}
                      onClick={() => handlePersonClick(person)}
                      sx={{
                        cursor: 'pointer',
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.04)',
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ width: 32, height: 32, fontSize: '14px', bgcolor: '#2B776E' }}>
                          {person.name.charAt(0).toUpperCase()}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={person.name}
                        secondary={person.email}
                        primaryTypographyProps={{ fontSize: '14px' }}
                        secondaryTypographyProps={{ fontSize: '12px' }}
                      />
                    </ListItem>
                  ))
                )}
              </Box>
              {value && (
                <Box sx={{ padding: 1, borderTop: '1px solid #e4e4e4' }}>
                  <Box
                    onClick={handleClear}
                    sx={{
                      padding: '8px 12px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      color: '#666',
                      textAlign: 'center',
                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.04)',
                      },
                    }}
                  >
                    Clear selection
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

export default PersonEditor;

