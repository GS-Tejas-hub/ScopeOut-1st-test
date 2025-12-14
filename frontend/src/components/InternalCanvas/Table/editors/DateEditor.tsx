import React, { useState, useRef, useEffect } from 'react';
import { Box, Popper, Paper, ClickAwayListener, Button, TextField } from '@mui/material';
import { CalendarMonth } from '@mui/icons-material';

interface DateEditorProps {
  value: string | null;
  onChange: (value: string | null) => void;
  onBlur: () => void;
  onCancel: () => void;
}

const DateEditor: React.FC<DateEditorProps> = ({ value, onChange, onBlur, onCancel }) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(value ? new Date(value) : null);
  const [currentMonth, setCurrentMonth] = useState<Date>(
    value ? new Date(value) : new Date()
  );
  const anchorRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (anchorRef.current) {
      setAnchorEl(anchorRef.current);
    }
  }, []);

  const formatDate = (date: Date | null): string => {
    if (!date) return '';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getDaysInMonth = (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handleDateClick = (day: number) => {
    const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    setSelectedDate(newDate);
    onChange(newDate.toISOString().split('T')[0]);
    setAnchorEl(null);
    setTimeout(() => onBlur(), 100);
  };

  const handleClear = () => {
    setSelectedDate(null);
    onChange(null);
    setAnchorEl(null);
    setTimeout(() => onBlur(), 100);
  };

  const handleToday = () => {
    const today = new Date();
    setSelectedDate(today);
    setCurrentMonth(today);
    onChange(today.toISOString().split('T')[0]);
    setAnchorEl(null);
    setTimeout(() => onBlur(), 100);
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const days: (number | null)[] = [];
  
  // Add days from previous month
  const prevMonthDays = getDaysInMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  for (let i = firstDay - 1; i >= 0; i--) {
    days.push(prevMonthDays - i);
  }
  
  // Add days from current month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }
  
  // Add days from next month to fill the grid
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    days.push(i);
  }

  const isToday = (day: number | null): boolean => {
    if (!day) return false;
    const today = new Date();
    return (
      day === today.getDate() &&
      currentMonth.getMonth() === today.getMonth() &&
      currentMonth.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (day: number | null): boolean => {
    if (!day || !selectedDate) return false;
    return (
      day === selectedDate.getDate() &&
      currentMonth.getMonth() === selectedDate.getMonth() &&
      currentMonth.getFullYear() === selectedDate.getFullYear()
    );
  };

  const isCurrentMonth = (index: number): boolean => {
    return index >= firstDay && index < firstDay + daysInMonth;
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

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
        <CalendarMonth sx={{ fontSize: '16px', color: '#999' }} />
        {formatDate(selectedDate) || 'Select date...'}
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
                padding: 2,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                border: '1px solid #e4e4e4',
                borderRadius: '8px',
                minWidth: 280,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                <Box
                  component="button"
                  onClick={prevMonth}
                  sx={{
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                  }}
                >
                  ←
                </Box>
                <Box sx={{ fontWeight: 600, fontSize: '16px' }}>
                  {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </Box>
                <Box
                  component="button"
                  onClick={nextMonth}
                  sx={{
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                  }}
                >
                  →
                </Box>
              </Box>
              
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5, marginBottom: 1 }}>
                {weekDays.map((day) => (
                  <Box
                    key={day}
                    sx={{
                      textAlign: 'center',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#666',
                      padding: '8px 4px',
                    }}
                  >
                    {day}
                  </Box>
                ))}
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5 }}>
                {days.map((day, index) => {
                  const isCurrent = isCurrentMonth(index);
                  const isDayToday = isToday(day);
                  const isDaySelected = isSelected(day);
                  
                  return (
                    <Box
                      key={index}
                      onClick={() => isCurrent && day && handleDateClick(day)}
                      sx={{
                        aspectRatio: '1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px',
                        cursor: isCurrent ? 'pointer' : 'default',
                        backgroundColor: isDaySelected ? '#2B776E' : isDayToday ? 'rgba(43, 119, 110, 0.1)' : 'transparent',
                        color: isDaySelected ? 'white' : isCurrent ? '#333' : '#999',
                        borderRadius: '4px',
                        '&:hover': isCurrent
                          ? {
                              backgroundColor: isDaySelected ? '#23665e' : 'rgba(0, 0, 0, 0.04)',
                            }
                          : {},
                      }}
                    >
                      {day}
                    </Box>
                  );
                })}
              </Box>

              <Box sx={{ display: 'flex', gap: 1, marginTop: 2, justifyContent: 'space-between' }}>
                <Button
                  size="small"
                  onClick={handleClear}
                  sx={{ fontSize: '12px', textTransform: 'none' }}
                >
                  Clear
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  onClick={handleToday}
                  sx={{
                    fontSize: '12px',
                    textTransform: 'none',
                    backgroundColor: '#2B776E',
                    '&:hover': {
                      backgroundColor: '#23665e',
                    },
                  }}
                >
                  Today
                </Button>
              </Box>
            </Paper>
          </ClickAwayListener>
        </Popper>
      )}
    </>
  );
};

export default DateEditor;

