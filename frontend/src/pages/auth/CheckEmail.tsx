import {
	Typography,
	Button,
	Box,
	IconButton,
	Paper,
} from "@mui/material";
import { Grid2 as Grid } from "@mui/material";
import { useNavigate } from "react-router-dom";
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

export default function CheckEmail() {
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
							sx={{ fontFamily: "Space Grotesk, sans-serif", display: "flex", justifyContent: "center", background: "linear-gradient(to right, #46A99E, #6359EE)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
						>
							Scopeout
						</Typography>
					</Box>

					<Box sx={{ border: "1px solid #E0E0E0", background: "#FBFBFB", borderRadius: "20px", p: 4, mt: 5, boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.05)", }}>
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", color: "#000000", fontWeight: 700, mb: 1 }}>Reset your password</Typography>
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#797979", mb: 4 }}>If an account exists, we’ll send magic link for resetting your password. Didn’t get them? Check the email address or ask to resend the link.</Typography>

						{/* Login Button */}
						<Button fullWidth size="small" variant="contained" sx={{ height: "45px", fontFamily: "Space Grotesk, sans-serif", mt: 3, py: 1.5, boxShadow: "none", textTransform: "none", color: "#000", borderRadius: "30px", bgcolor: "#5DCCBF", ":hover": { bgcolor: "#5DCCBF" } }} onClick={() => navigate("/password-recovery")}>
							Continue
						</Button>

						{/* Signup Link */}
						<Typography sx={{ mt: 2, textAlign: "left", fontFamily: "Inter, sans-serif", fontSize: "0.875rem", color: "#000000" }} onClick={() => navigate("/signin")}>
							<IconButton size="small" sx={{ p: 0, mr: 0.5, color: "#000000" }}>
								<ArrowForwardIcon />
							</IconButton> Resend instructions link
						</Typography>
					</Box>
				</Paper>
			</Grid>
		</Grid >
	);
}