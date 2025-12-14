import { Alert, AlertColor, Avatar, Box, Button, Divider, IconButton, Menu, MenuItem, Skeleton, Slide, SlideProps, Snackbar, Typography } from "@mui/material";
import { AccountCircleOutlined, ExpandMore, Logout, PlayArrow, SettingsOutlined } from "@mui/icons-material";
import { useEffect, useState } from "react";
import { getInitials } from "../../../../utils/functions";
import { getUser, logout } from "../../../../api/auth";
import { useNavigate } from "react-router-dom";
import { auth, signOut } from "../../../../firebaseConfig";

function SlideTransition(props: SlideProps) {
    return <Slide {...props} direction="left" />;
}


const RightSection = () => {
    const navigate = useNavigate();

    const [imageSrc, setImageSrc] = useState("");
    const [avatarPreview, setAvatarPreview] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [severity, setSeverity] = useState<AlertColor>("success");
    const [message, setMessage] = useState("");
    const [alertOpen, setAlertOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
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
                setSeverity("success");
                setMessage(response.message || "Logout successfully!");
                setAlertOpen(true);
                navigate("/signin");
            } else {
                throw new Error("User ID is null");
            }
        } catch (error) {
            setSeverity("error");
            setMessage((error as any).response?.data?.message || "Something went wrong!");
            setAlertOpen(true);
        } finally {
            setLoading(false);
        }
    }


    const getUserDetails = async () => {
        try {
            const userid = localStorage.getItem("userid");
            if (userid) {
                const response = await getUser(userid);
                setName(response.fullName);
                console.log(response.avatar)
                setTimeout(() => {
                    setAvatarPreview(response.avatar)
                }, 100);

            } else {
                throw new Error("User ID is null");
            }
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getUserDetails()
    }, [])

    useEffect(() => {
        if (avatarPreview) {
            const img = new Image();
            img.src = avatarPreview;
            img.onload = () => setImageSrc(avatarPreview);
            img.onerror = () => console.log("Image failed to load");
        }
    }, [avatarPreview]);

    return (
        <Box sx={{ position: "absolute", top: 10, background: "#FFF", right: 0, zIndex: 1 }}>
            <Snackbar open={alertOpen} autoHideDuration={1000} onClose={handleClose} slots={{ transition: SlideTransition }} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                <Alert
                    onClose={handleClose}
                    severity={severity}
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {message}
                </Alert>
            </Snackbar>
            {loading ? <Box sx={{ width: "100%" }}>
                <Skeleton variant="rectangular" height={50} />
            </Box> : <Box style={{ display: "flex", alignItems: "center", gap: "12px", background: "#FFF", padding: "10px 10px", borderRadius: "6px" }}>
                <Box sx={{ display: 'flex', alignItems: 'center', }} onClick={handleClick}>
                    <Avatar src={imageSrc || ""} sx={{ bgcolor: '#E0E0E0', color: 'black', cursor: "pointer", width: 33, height: 33, border: '2px solid #5DCCBF' }}>
                        {!imageSrc && getInitials(name)}
                    </Avatar>
                    <IconButton sx={{ marginLeft: "-5px", padding: '8px', color: 'black' }}>
                        <ExpandMore />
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
                        <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 600, textAlign: "left" }}>{name}</Typography>
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={() => { navigate('/profile'); handleClose() }} sx={{ width: '170px' }}>
                        <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, display: "flex", justifyContent: "start", alignItems: "center" }}>
                            <AccountCircleOutlined sx={{ marginRight: 1 }} />
                            Profile
                        </Typography>
                    </MenuItem>
                    <MenuItem onClick={handleClose} sx={{ width: '170px' }}>
                        <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, display: "flex", justifyContent: "start", alignItems: "center" }}>
                            <SettingsOutlined sx={{ marginRight: 1 }} />
                            Settings
                        </Typography>
                    </MenuItem>
                    <MenuItem onClick={handleLogout} sx={{ width: '170px' }}>
                        <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, display: "flex", justifyContent: "start", alignItems: "center" }}>
                            <Logout sx={{ marginRight: 1 }} />
                            Logout
                        </Typography>
                    </MenuItem>
                </Menu>

                <Button variant="outlined" sx={{ border: "1px solid #122620 !important", textTransform: "none", fontWeight: 500, color: "#122620" }}>
                    Share
                </Button>

                <Button
                    variant="contained"
                    sx={{
                        backgroundColor: "#122620",
                        textTransform: "none",
                        fontWeight: 500,
                        "&:hover": { backgroundColor: "#0f1d17" },
                    }}
                    startIcon={<PlayArrow />}
                >
                    Preview
                </Button>
            </Box>}
        </Box>
    )
}

export default RightSection