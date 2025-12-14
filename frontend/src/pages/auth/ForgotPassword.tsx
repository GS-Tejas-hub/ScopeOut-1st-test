import {
	Typography,
	TextField,
	Button,
	Box,
	IconButton,
	Paper,
	AlertColor,
	SlideProps,
	Slide,
	Snackbar,
	Alert,
	SnackbarCloseReason,
	CircularProgress,
} from "@mui/material";
import { Grid2 as Grid } from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { forgotPassword } from "../../api/auth";
import { useState } from "react";

function SlideTransition(props: SlideProps) {
	return <Slide {...props} direction="left" />;
}

export default function ForgotPassword() {
	const [open, setOpen] = useState(false);
	const [severity, setSeverity] = useState<AlertColor>("success");
	const [message, setMessage] = useState("");
	const [loading, setLoading] = useState(false);

	const navigate = useNavigate();

	const formik = useFormik({
		initialValues: {
			email: "",
		},
		validationSchema: Yup.object({
			email: Yup.string().email("Invalid email format").required("Email is required"),
		}),
		onSubmit: async (values) => {
			try {
				const response = await forgotPassword(values.email);
				setSeverity("success");
				setMessage(response.message || "");
				setOpen(true);
				if (response.accessToken) {
					localStorage.setItem("token", response.accessToken);
					localStorage.setItem("userid", response.user._id);
				}
				navigate("/check-email");
			} catch (error) {
				setSeverity("error");
				// Handle both string errors (thrown from auth.ts) and error objects
				const errorMessage = typeof error === 'string' 
					? error 
					: (error as any).response?.data?.message || (error as any).message || "Something went wrong!";
				setMessage(errorMessage);
				setOpen(true);
			} finally {
				setLoading(false); // Set loading to false once API request is complete
			}
		},
	});

	const handleClose = (
		_event?: React.SyntheticEvent | Event,
		reason?: SnackbarCloseReason,
	) => {
		if (reason === 'clickaway') {
			return;
		}

		setOpen(false);
	};

	return (
		<Grid container sx={{ height: "100vh" }}>
			<Snackbar open={open} autoHideDuration={1000} onClose={handleClose} slots={{ transition: SlideTransition }} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
				<Alert
					onClose={handleClose}
					severity={severity}
					variant="filled"
					sx={{ width: '100%' }}
				>
					{message}
				</Alert>
			</Snackbar>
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

					<Box
						component="form"
						onSubmit={formik.handleSubmit}
						sx={{ border: "1px solid #E0E0E0", background: "#FBFBFB", borderRadius: "20px", p: 4, mt: 5, boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.05)", }}
					>
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", color: "#000000", fontWeight: 700, mb: 1 }}>Password Recovery</Typography>
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#797979", mb: 4 }}>Enter the email you use for Scopeout</Typography>
						{/* Email Field */}
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#000000", mb: 1 }}>Your work email</Typography>
						<TextField
							fullWidth
							size="small"
							placeholder="Enter your email address"
							name="email"
							variant="outlined"
							value={formik.values.email}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							error={formik.touched.email && Boolean(formik.errors.email)}
							helperText={formik.touched.email && formik.errors.email}
							sx={{
								mb: 2,
								"& .MuiOutlinedInput-root": {
									backgroundColor: "#FFFFFF",
									borderRadius: "20px",
								},
							}}
						/>

						{/* Login Button */}
						<Button type="submit" disabled={loading} fullWidth size="small" variant="contained" sx={{ height: "45px", fontFamily: "Space Grotesk, sans-serif", mt: 3, py: 1.5, boxShadow: "none", textTransform: "none", color: "#000", borderRadius: "30px", bgcolor: "#5DCCBF", ":hover": { bgcolor: "#5DCCBF" } }}>

							{loading ? (
								<CircularProgress size={24} sx={{ color: "#fff" }} /> // Show loader
							) : (
								"Continue"
							)}
						</Button>

						{/* Signup Link */}
						<Typography sx={{ mt: 2, textAlign: "left", fontFamily: "Inter, sans-serif", fontSize: "0.875rem", color: "#000000" }} onClick={() => navigate("/signin")}>
							<IconButton size="small" sx={{ p: 0, mr: 0.5, color: "#000000" }}>
								<ArrowForwardIcon />
							</IconButton> Back to sign in
						</Typography>
					</Box>
				</Paper>
			</Grid>
		</Grid >
	);
}