import { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    TextField,
    InputAdornment,
    IconButton,
    MenuItem,
    Button,
    Typography,
    Box,
    Avatar
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CompletedCheck from '../../../../assets/popular_data_source/completed-check.svg';

const RestAPIConfiguration = (props: any) => {
    const { open, onClose } = props;
    const [apiKeyVisible, setApiKeyVisible] = useState(false);
    const [refreshRate, setRefreshRate] = useState("Hourly");
    const [successOpen, setSuccessOpen] = useState(false);

    const handleClose = () => {
        setSuccessOpen(false)
        setApiKeyVisible(false)
        setRefreshRate("Hourly")
        onClose()
    }
    const handleConnect = () => {
        setSuccessOpen(true);
    }

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
            {!successOpen ? <>
                <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", color: "#191919" }}>
                    Configure REST API
                    <IconButton onClick={handleClose}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {/* Connection Name */}
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", }}>Connection name</Typography>
                        <TextField
                            fullWidth
                            placeholder="Enter connection name"
                            size="small"
                            sx={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.875rem",
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: "50px",
                                },
                            }}
                        />

                        {/* API Key */}
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", mt: 1 }}>API Key / Access Token</Typography>
                        <TextField
                            fullWidth
                            size="small"
                            type={apiKeyVisible ? "text" : "password"}
                            placeholder="Enter here"
                            sx={{
                                fontFamily: "Inter, sans-serif", "& .MuiOutlinedInput-root": {
                                    borderRadius: "50px",
                                },
                            }}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setApiKeyVisible(!apiKeyVisible)}>
                                            {apiKeyVisible ? <VisibilityIcon /> : <VisibilityOffIcon />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <Typography sx={{ fontSize: "0.625rem", color: "gray", fontFamily: "Inter, sans-serif" }}>
                            Find this in your REST API account settings
                        </Typography>

                        {/* Service URL */}
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", mt: 1 }}>Service URL <span style={{ color: "red" }}>*</span></Typography>
                        <TextField
                            fullWidth
                            placeholder="https://api.example.com/v1/"
                            size="small"
                            sx={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.875rem",
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: "50px",
                                },
                            }}
                        />

                        {/* Data Refresh Rate */}
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", mt: 1 }}>Data Refresh Rate</Typography>
                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <TextField
                                select
                                size="small"
                                fullWidth
                                value={refreshRate}
                                onChange={(e) => setRefreshRate(e.target.value)}
                                sx={{
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "0.875rem",
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "50px",
                                    },
                                }}
                            >
                                <MenuItem value="Hourly">Hourly</MenuItem>
                                <MenuItem value="Daily">Daily</MenuItem>
                            </TextField>
                            <Button variant="outlined" fullWidth sx={{ ml: 4, borderColor: "#8AC7BE", color: "#333", textTransform: "none", fontFamily: "Inter, sans-serif", borderRadius: "50px" }}>
                                Test Connection
                            </Button>
                        </Box>

                        {/* Buttons */}
                        <Button variant="contained" sx={{ mt: 2, backgroundColor: "#5DCCBF", color: "#000000", textTransform: "none", fontFamily: "Inter, sans-serif", borderRadius: "50px", boxShadow: "none" }} onClick={handleConnect}>
                            Connect Source
                        </Button>
                    </Box>
                </DialogContent>
            </> : <>
                <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "Space Grotesk, sans-serif", fontSize: "1.125rem", fontWeight: 500, color: "#191919" }}>
                    Configure REST API
                    <IconButton onClick={handleClose}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent>
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <Avatar src={CompletedCheck} alt="Success" sx={{ width: "90px", height: "90px" }} />
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", fontWeight: 500, }}>Connection Successful!</Typography>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <Typography sx={{ width: "238px", textAlign: "center", mt: 1, fontFamily: "Inter, sans-serif", fontSize: "1rem", fontWeight: 400, color: "#797979" }}>Your REST API data source has been successfully connected.</Typography>
                    </Box>
                    <Box sx={{ mt: 4 }}>
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", mt: 1 }}>Data Refresh Rate</Typography>
                        <TextField
                            select
                            size="small"
                            fullWidth
                            value={refreshRate}
                            onChange={(e) => setRefreshRate(e.target.value)}
                            sx={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.875rem",
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: "50px",
                                },
                            }}
                        >
                            <MenuItem value="Hourly">Hourly</MenuItem>
                            <MenuItem value="Daily">Daily</MenuItem>
                        </TextField>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "end", gap: 2, alignItems: "center" }}>
                        <Button variant="text" sx={{ mt: 2, color: "#000000", textTransform: "none", textDecoration: "dotted", fontFamily: "Inter, sans-serif", boxShadow: "none" }} onClick={handleConnect}>
                            Connect another Source
                        </Button>
                        <Button variant="contained" sx={{ mt: 2, backgroundColor: "#5DCCBF", color: "#000000", textTransform: "none", fontFamily: "Inter, sans-serif", borderRadius: "50px", boxShadow: "none" }} onClick={handleConnect}>
                            View connection
                        </Button>
                    </Box>

                </DialogContent>
            </>}
        </Dialog>
    );
}

export default RestAPIConfiguration