import React, { useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Button,
  Box,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Chip,
  Typography,
  Divider,
  TextField,
  Tooltip,
} from "@mui/material";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import PlayArrowIcon from "@mui/icons-material/PlayArrow"; //  Previewbutton
import logoUrl from "../../assets/Frame3.svg";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { logout } from "../../api/auth";
import { signOut } from "firebase/auth";
import { auth } from "../../firebaseConfig";
import { getInitials } from "../../utils/functions";
import { useUser } from "../../context/UserContext";

interface TopBarProps {
  projectName?: string;
  onProjectNameChange?: (name: string) => void;
  projectId?: string;
}

const TopBar = ({ projectName = "Untitled", onProjectNameChange }: TopBarProps) => {
  const { setIsFileSharing } = useUser()
  const [titleMenuAnchorEl, setTitleMenuAnchorEl] =
    React.useState<null | HTMLElement>(null);
  const titleMenuOpen = Boolean(titleMenuAnchorEl);

  const navigate = useNavigate();

  const { user } = useUser();

  const [imageSrc, setImageSrc] = useState("");
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  // Project name editing state
  const [isEditingName, setIsEditingName] = useState(false);
  const [editingName, setEditingName] = useState(projectName);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    try {
      const userid = localStorage.getItem('userid')
      const loginType = localStorage.getItem('loginType')
      if (userid) {
        const response = await logout(userid);
        if (loginType == 'google') {
          localStorage.removeItem('loginType')
          await signOut(auth);
        }
        console.log("Logout successful:", response.message);
        navigate("/signin");
      } else {
        throw new Error("User ID is null");
      }
    } catch (error) {
      console.error("Logout failed:", error);
      navigate("/signin");
    }
  }

  const handleTitleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setTitleMenuAnchorEl(event.currentTarget);
  };
  const handleTitleClose = () => {
    setTitleMenuAnchorEl(null);
  }

  // Project name editing handlers
  const handleStartEditing = () => {
    setIsEditingName(true);
    setEditingName(projectName);
    setTitleMenuAnchorEl(null);
  };

  const handleSaveName = () => {
    if (editingName.trim() && editingName !== projectName) {
      onProjectNameChange?.(editingName.trim());
    }
    setIsEditingName(false);
  };

  const handleCancelEditing = () => {
    setEditingName(projectName);
    setIsEditingName(false);
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      handleSaveName();
    } else if (event.key === 'Escape') {
      handleCancelEditing();
    }
  };

  useEffect(() => {
    if (user?.avatar) {
      const img = new Image();
      img.src = user.avatar;
      img.onload = () => setImageSrc(user.avatar!);
    }
  }, [user?.avatar]);

  return (
    <>
      <AppBar
        position="fixed"
        color="default"
        elevation={1}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: "#fff",
          //   borderBottom: "1px solid #e0e0e0",
          width: "406px",
          top: "10px",
          left: "20px",
          height: "50px",
          borderRadius: "6px",
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Toolbar sx={{ minHeight: "50px !important" }}>
          {/*  Left Group  */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <RouterLink
              to="/home"
              style={{
                display: "inline-block",
                lineHeight: 0 /* Prevents extra space */,
              }}
            >
              <img
                src={logoUrl}
                alt="Scopeout Logo"
                style={{
                  height: "23px",
                  width: "auto",
                  display: "block",
                  verticalAlign: "middle" /* Helps alignment */,
                }}
              />
            </RouterLink>
            {/* Beta Chip */}
            <Chip
              label="Beta"
              size="small"
              sx={{
                backgroundColor: "#EDEFF0",
                color: "#575757",
                fontWeight: "medium",
                height: "20px",
              }}
            />

            {isEditingName ? (
              <TextField
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                onKeyDown={handleKeyPress}
                onBlur={handleSaveName}
                variant="outlined"
                size="small"
                autoFocus
                sx={{
                  width: 'auto',
                  maxWidth: '200px',
                  '& .MuiOutlinedInput-root': {
                    fontSize: '0.875rem',
                    fontFamily: 'space grotesk',
                    fontWeight: 'medium',
                    height: '32px',
                    backgroundColor: 'transparent',
                    '& fieldset': {
                      border: 'none',
                    },
                    '&:hover fieldset': {
                      border: 'none',
                    },
                    '&.Mui-focused fieldset': {
                      border: 'none',
                    },
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.04)',
                    },
                    '&.Mui-focused': {
                      backgroundColor: 'rgba(0, 0, 0, 0.02)',
                    }
                  },
                  '& .MuiInputBase-input': {
                    padding: '6px 8px',
                    textAlign: 'left',
                    color: 'text.primary',
                  }
                }}
              />
            ) : (
              <Tooltip title={projectName}>
                <Button
                  color="inherit"
                  endIcon={<ArrowDropDownIcon />}
                  sx={{
                    textTransform: "none",
                    color: "text.primary",
                    fontWeight: "medium",
                    fontFamily: "Space Grotesk, sans-serif",
                    height: "32px",
                    padding: "6px 8px",
                    justifyContent: "flex-start",
                    backgroundColor: "transparent",
                    "&:hover": {
                      backgroundColor: "rgba(0, 0, 0, 0.04)",
                    },
                    maxWidth: "100px",   // control width
                    minWidth: "auto",
                  }}
                  onClick={handleTitleClick}
                >
                  <Box
                    sx={{
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                      flexGrow: 1,
                      textAlign: "left",
                    }}
                  >
                    {projectName}
                  </Box>
                </Button>
              </Tooltip>
            )}

            <Menu
              anchorEl={titleMenuAnchorEl}
              open={titleMenuOpen}
              onClose={handleTitleClose}
            >
              <MenuItem onClick={handleStartEditing}>
                Rename
              </MenuItem>
              <MenuItem onClick={handleTitleClose}>File Options...</MenuItem>
            </Menu>
            {/* Upgrade Button */}
            {!isEditingName && <Button
              color="inherit"
              sx={{ width: "90px", background: "#2B776E", borderRadius: "100px", color: "#FFF", textTransform: "none", fontFamily: "space grotesk" }}
            >
              Upgrade
            </Button>}
          </Box>
        </Toolbar>
      </AppBar>

      <AppBar
        position="fixed"
        color="default"
        elevation={1}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: '#fff',
          // borderBottom: '1px solid #e0e0e0',
          width: "286px",
          height: "50px",
          top: "10px",
          right: "20px",
          borderRadius: "6px",
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Toolbar sx={{ minHeight: '50px !important' }}>
          {/* --- Right Group --- */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', }} onClick={handleClick}>
              <Avatar src={imageSrc || ""} sx={{ bgcolor: '#E0E0E0', color: 'black', cursor: "pointer", width: 36, height: 36, border: '2px solid #5DCCBF' }}>
                {!imageSrc && getInitials(user?.fullName || '')}
              </Avatar>
              <IconButton sx={{ marginLeft: "-5px", padding: '8px', color: 'black' }}>
                <ExpandMoreIcon />
              </IconButton>
            </Box>
            <Menu
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              sx={{ mt: 1, borderRadius: '8px', width: '250px' }}
            >
              <MenuItem sx={{ cursor: 'default', padding: '0px 10px', width: '170px' }}>
                <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 600, textAlign: "left" }}>{user?.fullName || ''}</Typography>
              </MenuItem>
              <Divider />
              <MenuItem onClick={() => { navigate('/profile'); handleClose() }} sx={{ width: '170px' }}>
                <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, display: "flex", justifyContent: "start", alignItems: "center" }}>
                  <AccountCircleOutlinedIcon sx={{ marginRight: 1 }} />
                  Profile
                </Typography>
              </MenuItem>
              <MenuItem onClick={handleClose} sx={{ width: '170px' }}>
                <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, display: "flex", justifyContent: "start", alignItems: "center" }}>
                  <SettingsOutlinedIcon sx={{ marginRight: 1 }} />
                  Settings
                </Typography>
              </MenuItem>
              <MenuItem onClick={handleLogout} sx={{ width: '170px' }}>
                <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, display: "flex", justifyContent: "start", alignItems: "center" }}>
                  <LogoutIcon sx={{ marginRight: 1 }} />
                  Logout
                </Typography>
              </MenuItem>
            </Menu>
            {/* Share Button */}
            <Button
              variant="outlined"
              size="small"
              onClick={() => setIsFileSharing(true)}
              sx={{
                mr: 1,
                fontFamily: "space grotesk",
                textTransform: 'none',
                borderRadius: '20px',
                borderColor: '#bdbdbd',
                color: 'text.primary',
                '&:hover': {
                  borderColor: '#9e9e9e',
                  backgroundColor: 'rgba(0, 0, 0, 0.04)'
                }
              }}
            >
              Share
            </Button>
            <Button
              variant="contained"
              disableElevation
              startIcon={<PlayArrowIcon fontSize="small" />}
              size="small"
              disabled
              sx={{
                textTransform: 'none',
                fontFamily: "space grotesk",
                backgroundColor: '#E8EAED',
                color: '#000',
                borderRadius: '20px',
                '&:hover': {
                  backgroundColor: '#e0e0e0'
                }
              }}
            >
              Preview
            </Button>
          </Box>


        </Toolbar>
      </AppBar>
    </>
  );
};

export default TopBar;
