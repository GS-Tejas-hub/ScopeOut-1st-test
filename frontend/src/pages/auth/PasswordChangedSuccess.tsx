import {
    Typography,
    Button,
    Box,
    Paper,
} from "@mui/material";
import { Grid2 as Grid } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function PasswordChangedSuccess() {
    const navigate = useNavigate();

    return (
        <Grid container sx={{ height: "100vh" }}>
            {/* Left Section - Login Form */}
            <Grid size={12} sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Paper sx={{ width: 480, p: 4, borderRadius: 3, boxShadow: "none", }}>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", mb: 1 }}>
                        <Typography
                            variant="h4"
                            fontWeight="bold"
                            sx={{ marginTop: "-200px", fontFamily: "Space Grotesk, sans-serif", display: "flex", justifyContent: "center", background: "linear-gradient(to right, #46A99E, #6359EE)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
                        >
                            Scopeout
                        </Typography>
                    </Box>

                    <Box
                        component="form"
                        sx={{ border: "1px solid #E0E0E0", background: "#FBFBFB", borderRadius: "20px", p: 4, mt: 3, boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.05)", }}
                    >
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", color: "#000000", fontWeight: 700, mb: 1 }}>Password Changed</Typography>
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#797979", mb: 4 }}>Your password has been changed successfully.</Typography>

                        <Button fullWidth size="small" variant="contained" sx={{ height: "45px", fontFamily: "Space Grotesk, sans-serif", mt: 1, py: 1.5, boxShadow: "none", textTransform: "none", color: "#000", borderRadius: "30px", bgcolor: "#5DCCBF", ":hover": { bgcolor: "#5DCCBF" } }} onClick={() => navigate("/signin")}>
                            Sign in again
                        </Button>

                    </Box>
                </Paper>
            </Grid>
        </Grid >
    );
}