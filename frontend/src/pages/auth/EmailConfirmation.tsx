import {
    Typography,
    Box,
    Paper,
} from "@mui/material";
import { Grid2 as Grid } from "@mui/material";

export default function EmailConfirmation() {

    return (
        <Grid container sx={{ height: "100vh" }}>
            <Grid size={12} sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Paper sx={{ p: 4, borderRadius: 3, boxShadow: "none", }}>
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
                        sx={{ p: 4, mt: 5, textAlign: "center", width: "450px" }}
                    >
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "2.25rem", color: "#000000", fontWeight: 700, mb: 1 }}>Please verify your email</Typography>
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#797979", mb: 4 }}>You’re almost done! Check your email and click the confirmation link to get started.</Typography>
                    </Box>
                </Paper>
            </Grid>
        </Grid >
    );
}