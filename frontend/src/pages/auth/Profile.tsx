import { useEffect, useState } from "react";
import { Box, Typography, TextField, Button, Avatar, Tabs, Tab, MenuItem, Select, Divider, AlertColor, SlideProps, Slide, Snackbar, Alert, SnackbarCloseReason, CircularProgress } from "@mui/material";
import { Roles } from "../../utils/constants";
import { getUser, updateUser, uploadAvatar } from "../../api/auth";
import { getInitials } from "../../utils/functions";
import { useNavigate } from "react-router-dom";

function SlideTransition(props: SlideProps) {
    return <Slide {...props} direction="left" />;
}

const Profile = () => {
    const [tab, setTab] = useState(0);
    const [avatar, setAvatar] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState<AlertColor>("success");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [isEditName, setIsEditName] = useState(false)

    const navigate = useNavigate();

    const getUserDetails = async () => {
        try {
            const userid = localStorage.getItem("userid");
            if (userid) {
                const response = await getUser(userid);
                setName(response.fullName);
                setEmail(response.email);
                setRole(response.role);
                setAvatarPreview(response.avatar)
            } else {
                throw new Error("User ID is null");
            }
        } catch (error) {
            console.log(error)
            setSeverity("error");
            setMessage((error as any).response?.data?.message || "Something went wrong!");
            setOpen(true);
        } finally {
            setLoading(false);
        }
    }

    const handleChange = async () => {
        try {
            setLoading(true);
            const userid = localStorage.getItem('userid');
            const token = localStorage.getItem("token");
            
            if (!userid || !token) {
                throw new Error("User ID is null or token is not valid");
            }

            let updatedUser = null;

            // Upload avatar to backend (GCS bucket) if changed
            if (avatar) {
                try {
                    updatedUser = await uploadAvatar(avatar, userid);
                    // Update avatar preview with the new URL from backend
                    if (updatedUser?.avatar) {
                        setAvatarPreview(updatedUser.avatar);
                    }
                } catch (error) {
                    throw new Error((error as any).response?.data?.message || "Avatar upload failed!");
                }
            }

            // Update other profile fields if changed
            let body: any = {
                userId: userid,
            };
            let hasOtherUpdates = false;

            if (name) {
                body.fullName = name;
                hasOtherUpdates = true;
            }
            if (email) {
                body.email = email;
                hasOtherUpdates = true;
            }
            if (role) {
                body.role = role;
                hasOtherUpdates = true;
            }

            // Update other fields if there are changes
            if (hasOtherUpdates) {
                updatedUser = await updateUser(body);
            }

            // Reset avatar state after successful upload
            if (avatar) {
                setAvatar(null);
            }

            // Refresh user details to get latest data
            await getUserDetails();

            setSeverity("success");
            setMessage("Profile updated successfully!");
            setIsEditName(false);
        } catch (error) {
            setSeverity("error");
            setMessage((error as any).response?.data?.message || (error as any).message || "Update failed!");
        } finally {
            setLoading(false);
            setOpen(true);
        }
    };

    const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setAvatar(file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const handleClose = (
        _event?: React.SyntheticEvent | Event,
        reason?: SnackbarCloseReason,
    ) => {
        if (reason === 'clickaway') {
            return;
        }

        setOpen(false);
    };

    useEffect(() => {
        getUserDetails()
    }, [])

    return (
        <>
            {loading ? <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", width: "100%" }}><CircularProgress /></Box> : <Box>
                <Snackbar open={open} autoHideDuration={1000} onClose={handleClose} slots={{ transition: SlideTransition }} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} sx={{ zIndex: 99999 }}>
                    <Alert
                        onClose={handleClose}
                        severity={severity}
                        variant="filled"
                        sx={{ width: '100%' }}
                    >
                        {message}
                    </Alert>
                </Snackbar>
                <Box sx={{ mx: "auto", p: 3, borderRadius: 2, boxShadow: "none", bgcolor: "white" }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                        <Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                                {isEditName ? <>
                                    <label htmlFor="avatar-upload">
                                        <Avatar src={avatarPreview} sx={{ bgcolor: '#E0E0E0', color: 'black', cursor: "pointer", width: 56, height: 56, border: '2px solid #5DCCBF' }}>
                                            {!avatar && getInitials(name)}
                                        </Avatar>
                                    </label>
                                    <input type="file" id="avatar-upload" accept="image/*" hidden onChange={handleAvatarChange} />
                                </> : <Avatar src={avatarPreview} sx={{ bgcolor: '#E0E0E0', color: 'black', cursor: "pointer", width: 56, height: 56, border: '2px solid #5DCCBF' }}>

                                    {!avatar && getInitials(name)}
                                </Avatar>}
                                <Box>
                                    <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "1.5rem", fontWeight: 700 }}>{name}</Typography>
                                    <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", fontWeight: 400, color: "#9E9E9E", mt: 0.5 }}>Daily AI usage limit resets at midnight UTC</Typography>
                                </Box>
                            </Box>
                        </Box>
                        <Button size="small" sx={{ fontFamily: "Space Grotesk, sans-serif", textTransform: "none", color: "#000" }} onClick={() => setIsEditName(!isEditName)}>{isEditName ? "Hide" : "Change"}</Button>
                    </Box>
                    <Divider sx={{ mb: 3 }} />
                    <Tabs
                        value={tab}
                        onChange={(_event, newValue) => setTab(newValue)}
                        sx={{
                            "& .MuiTab-root": {
                                textTransform: "none",
                                fontFamily: "Space Grotesk, sans-serif",
                                color: "black", // Default text color
                            },
                            "& .Mui-selected": {
                                color: "black !important", // Ensures selected tab text is black
                            },
                            "& .MuiTabs-indicator": { display: "none" }, // Hides the default indicator
                        }}
                    >
                        <Tab
                            label="Profile"
                            sx={{
                                textTransform: "none",
                                fontWeight: tab === 0 ? 700 : 400,
                                bgcolor: tab === 0 ? "#EDEFF0" : "transparent",
                                borderRadius: "100px",
                                mr: 1,
                                p: 0,
                                color: "#000000",
                                height: "32px",
                                width: "150px",
                            }}
                        />
                        <Tab
                            label="Plans & Bills"
                            sx={{
                                textTransform: "none",
                                fontWeight: tab === 1 ? 700 : 400,
                                bgcolor: tab === 1 ? "#EDEFF0" : "transparent",
                                borderRadius: "100px",
                                color: "#000000",
                                height: "32px",
                                width: "150px"

                            }}
                        />
                    </Tabs>
                    <Divider sx={{ mt: 3 }} />
                    {tab === 0 && (
                        <Box mt={3}>
                            <Box>
                                <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 500 }}>Full Name</Typography>
                                <TextField disabled={!isEditName} fullWidth size="small" value={name} onChange={(e) => setName(e.target.value)} sx={{
                                    mt: 1,
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "20px", // Applies to the entire TextField
                                        fontFamily: "Space Grotesk, sans-serif",
                                    },
                                    "& .MuiOutlinedInput-input": {
                                        borderRadius: "20px", // Ensures input field inside also follows
                                        fontFamily: "Space Grotesk, sans-serif",
                                    },
                                }} />

                            </Box>
                            <Divider sx={{ mt: 5 }} />
                            <Box>
                                <Box display="flex" justifyContent="space-between" alignItems="center" mt={4}>
                                    <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 500 }}>Email Address</Typography>
                                    {/* <Button size="small" sx={{ fontFamily: "Space Grotesk, sans-serif", textTransform: "none", color: "#000" }} onClick={() => setisEditName(!isEditName)}>{isEditName ? "Hide" : "Change"}</Button> */}
                                </Box>
                                <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 400, mt: 1, color: "#172B4D" }}>{email}</Typography>

                                {isEditName && <Box>
                                    <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 400, mt: 4 }}>New Email Address<span style={{ color: "red" }}>*</span></Typography>
                                    <TextField fullWidth size="small" value={email} onChange={(e) => setEmail(e.target.value)} sx={{
                                        mt: 1,
                                        "& .MuiOutlinedInput-root": {
                                            borderRadius: "20px", // Applies to the entire TextField
                                            fontFamily: "Space Grotesk, sans-serif",
                                        },
                                        "& .MuiOutlinedInput-input": {
                                            borderRadius: "20px", // Ensures input field inside also follows
                                            fontFamily: "Space Grotesk, sans-serif",
                                        },
                                    }} />

                                    {/* <Box sx={{ width: "100%", display: "flex", justifyContent: "end" }}>
                                        <Button variant="contained" color="primary" onClick={handleChange} sx={{ mt: 2, mb: -2, background: "#5DCCBF", boxShadow: "none", borderRadius: 20, textTransform: "none", color: "#000", textAlign: "right" }}>
                                            Update Email
                                        </Button>
                                    </Box> */}
                                </Box>}
                            </Box>
                            <Divider sx={{ mt: 5 }} />
                            <Box>
                                <Box display="flex" justifyContent="space-between" alignItems="center" mt={4}>
                                    <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 500 }}>Password</Typography>
                                    <Button size="small" sx={{ fontFamily: "Space Grotesk, sans-serif", textTransform: "none", color: "#000" }} onClick={() => navigate('/forgot-password')}>{"Change"}</Button>
                                </Box>
                            </Box>
                            <Divider sx={{ mt: 5 }} />
                            <Typography mt={4} sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 500 }}>Role</Typography>
                            <Select fullWidth disabled={!isEditName} size="small" value={role} onChange={(e) => setRole(e.target.value)} sx={{ mt: 1, borderRadius: "20px", fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem" }}>
                                {Roles.map(item => <MenuItem value={item.value} sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem" }}>{item.label}</MenuItem>)}
                            </Select>
                            <Divider sx={{ mt: 5 }} />
                            {isEditName &&
                                <Box sx={{ width: "100%", display: "flex", justifyContent: "end" }}>
                                    <Button variant="contained" color="primary" onClick={handleChange} sx={{ mt: 2, mb: -2, background: "#5DCCBF", boxShadow: "none", width: "200px", borderRadius: 20, textTransform: "none", color: "#000", textAlign: "right" }}>
                                        Save Changes
                                    </Button>
                                </Box>}
                        </Box>
                    )
                    }
                </Box >
            </Box>}
        </>
    );
};

export default Profile;
