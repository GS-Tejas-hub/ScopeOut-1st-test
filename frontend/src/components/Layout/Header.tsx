import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  Avatar,
  IconButton,
  MenuItem,
  Divider,
  Menu,
  AlertColor,
  Snackbar,
  Alert,
  SlideProps,
  Slide,
  CircularProgress,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUser, logout } from "../../api/auth";
import { getInitials } from "../../utils/functions";
import { auth, signOut } from "../../firebaseConfig";
import { useUser } from "../../context/UserContext";

function SlideTransition(props: SlideProps) {
  return <Slide {...props} direction="left" />;
}

const Header = () => {
  const { user, setUser } = useUser();
  const navigate = useNavigate();

  const [imageSrc, setImageSrc] = useState("");
  const [alertOpen, setAlertOpen] = useState(false);
  const [severity, setSeverity] = useState<AlertColor>("success");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    try {
      const userid = localStorage.getItem("userid");
      const loginType = localStorage.getItem("loginType");
      if (userid) {
        const response = await logout(userid);
        if (loginType == "google") {
          localStorage.removeItem("loginType");
          await signOut(auth);
        }
        setSeverity("success");
        setMessage(response.message || "Logout successfully!");
        setAlertOpen(true);
        navigate("/signin");
      } else {
        throw new Error("User ID is null");
      }
    } catch (error) {
      setSeverity("error");
      setMessage(
        (error as any).response?.data?.message || "Something went wrong!"
      );
      setAlertOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const getUserDetails = async () => {
    try {
      const userid = localStorage.getItem("userid");
      if (userid) {
        const response = await getUser(userid);

        // ✅ Update context instead of local state
        setUser({
          fullName: response.fullName,
          email: response.email,
          avatar: response.avatar,
        });
      } else {
        throw new Error("User ID is null");
      }
    } catch (error) {
      setMessage(
        (error as any).response?.data?.message || "Something went wrong!"
      );
      setSeverity("error");
      setAlertOpen(true);
      localStorage.removeItem("userid");
      localStorage.removeItem("token");
      localStorage.removeItem("loginType");
      navigate("/signin");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUserDetails();
  }, []);

  useEffect(() => {
    if (user?.avatar) {
      const img = new Image();
      img.src = user.avatar;
      img.onload = () => setImageSrc(user.avatar!);
    }
  }, [user?.avatar]);

  return (
    <>
      {loading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
            width: "100%",
          }}
        >
          <CircularProgress />
        </Box>
      ) : (
        <AppBar
          position="fixed"
          elevation={0}
          sx={{
            backgroundColor: "white",
            zIndex: 9999,
            borderBottom: "2px solid #F4F6F7",
          }}
        >
          <Snackbar
            open={alertOpen}
            autoHideDuration={1000}
            onClose={handleClose}
            slots={{ transition: SlideTransition }}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <Alert
              onClose={handleClose}
              severity={severity}
              variant="filled"
              sx={{ width: "100%" }}
            >
              {message}
            </Alert>
          </Snackbar>
          <Toolbar sx={{ justifyContent: "space-between" }}>
            {/* Left Side - Logo */}
            <Box
              display="flex"
              alignItems="center"
              sx={{ cursor: "pointer" }}
              onClick={() => (window.location.href = "/")}
            >
              <Typography
                variant="h5"
                fontWeight="bold"
                sx={{
                  fontFamily: "Space Grotesk, sans-serif",
                  display: "flex",
                  justifyContent: "center",
                  background: "linear-gradient(to right, #46A99E, #6359EE)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Scopeout
              </Typography>
              <Box
                sx={{
                  fontFamily: "Space Grotesk, sans-serif",
                  backgroundColor: "#F4D03F",
                  color: "black",
                  fontSize: "12px",
                  padding: "2px 6px",
                  borderRadius: "6px",
                  marginLeft: "8px",
                  mt: 0.5,
                }}
              >
                Beta
              </Box>
            </Box>

            {/* Right Side - Invite Friends + Profile */}
            <Box display="flex" alignItems="center" gap={2}>
              <Button
                startIcon={<PersonAddAltIcon />}
                variant="contained"
                sx={{
                  backgroundColor: "#EDEFF0",
                  color: "black",
                  textTransform: "none",
                  borderRadius: "6px",
                  "&:hover": { backgroundColor: "#E0E0E0" },
                  boxShadow: "none",
                }}
              >
                Invite Friends
              </Button>

              <Box
                sx={{ display: "flex", alignItems: "center" }}
                onClick={handleClick}
              >
                <Avatar
                  src={imageSrc || ""}
                  sx={{
                    bgcolor: "#E0E0E0",
                    color: "black",
                    cursor: "pointer",
                    width: 46,
                    height: 46,
                    border: "2px solid #5DCCBF",
                  }}
                >
                  {!imageSrc && getInitials(user?.fullName || "")}
                </Avatar>
                <IconButton
                  sx={{ marginLeft: "-5px", padding: "8px", color: "black" }}
                >
                  <ExpandMoreIcon />
                </IconButton>
              </Box>
              <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                sx={{ mt: 1, borderRadius: "8px", width: "250px" }}
              >
                <MenuItem
                  sx={{
                    cursor: "default",
                    padding: "0px 10px",
                    width: "170px",
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: "Poppins, sans-serif",
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      textAlign: "left",
                    }}
                  >
                    {user?.fullName || ""}
                  </Typography>
                </MenuItem>
                <Divider />
                <MenuItem
                  onClick={() => {
                    navigate("/profile");
                    handleClose();
                  }}
                  sx={{ width: "170px" }}
                >
                  <Typography
                    sx={{
                      fontFamily: "Poppins, sans-serif",
                      fontSize: "0.875rem",
                      fontWeight: 400,
                      display: "flex",
                      justifyContent: "start",
                      alignItems: "center",
                    }}
                  >
                    <AccountCircleOutlinedIcon sx={{ marginRight: 1 }} />
                    Profile
                  </Typography>
                </MenuItem>
                <MenuItem onClick={handleClose} sx={{ width: "170px" }}>
                  <Typography
                    sx={{
                      fontFamily: "Poppins, sans-serif",
                      fontSize: "0.875rem",
                      fontWeight: 400,
                      display: "flex",
                      justifyContent: "start",
                      alignItems: "center",
                    }}
                  >
                    <SettingsOutlinedIcon sx={{ marginRight: 1 }} />
                    Settings
                  </Typography>
                </MenuItem>
                <MenuItem onClick={handleLogout} sx={{ width: "170px" }}>
                  <Typography
                    sx={{
                      fontFamily: "Poppins, sans-serif",
                      fontSize: "0.875rem",
                      fontWeight: 400,
                      display: "flex",
                      justifyContent: "start",
                      alignItems: "center",
                    }}
                  >
                    <LogoutIcon sx={{ marginRight: 1 }} />
                    Logout
                  </Typography>
                </MenuItem>
              </Menu>
            </Box>
          </Toolbar>
        </AppBar>
      )}
    </>
  );
};

export default Header;
