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
import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import { resetPassword } from "../../api/auth";

function SlideTransition(props: SlideProps) {
	return <Slide {...props} direction="left" />;
}

export default function PasswordRecovery() {
	const navigate = useNavigate();
	const [email, setEmail] = useState("");
	const [token, setToken] = useState("");
	const [open, setOpen] = useState(false);
	const [severity, setSeverity] = useState<AlertColor>("success");
	const [message, setMessage] = useState("");
	const [loading, setLoading] = useState(false);

	const formik = useFormik({
		initialValues: {
			password: "",
			confirmpassword: "",
		},
		validationSchema: Yup.object({
			password: Yup.string().required("Password is required"),
			confirmpassword: Yup.string().oneOf([Yup.ref("password"), undefined], "Passwords must match"),
		}),
		onSubmit: async (values) => {
			console.log("Form Values:", values);
			try {
				const response = await resetPassword(token, values.password);
				setSeverity("success");
				setMessage(response.message || "Login successfully!");
				setOpen(true);
				if (response.accessToken) {
					localStorage.setItem("token", response.accessToken);
					localStorage.setItem("userid", response.user._id);
				}
				navigate("/password-changed-successfully");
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

	useEffect(() => {
		const token = localStorage.getItem("token");
		if (token) {
			const decodedToken = jwtDecode<{ email: string }>(token);
			console.log("Decoded Token:", decodedToken);
			setEmail(decodedToken.email);
			setToken(token);
		}
	}, [])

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
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#797979", mb: 4 }}>Email: {email} </Typography>
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#000000", mb: 1 }}>New Password</Typography>
						<TextField
							fullWidth
							size="small"
							placeholder="Enter your password"
							type="password"
							name="password"
							variant="outlined"
							value={formik.values.password}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							error={formik.touched.password && Boolean(formik.errors.password)}
							helperText={formik.touched.password && formik.errors.password}
							sx={{
								mb: 2,
								"& .MuiOutlinedInput-root": {
									backgroundColor: "#FFFFFF",
									borderRadius: "20px",
									fontFamily: "Inter, sans-serif", fontSize: "0.875rem",
								},
							}}
						/>

						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#000000", mb: 1 }}>Re-enter New Password</Typography>
						<TextField
							fullWidth
							size="small"
							placeholder="Enter your password again"
							type="confirmpassword"
							name="confirmpassword"
							variant="outlined"
							value={formik.values.confirmpassword}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							error={formik.touched.confirmpassword && Boolean(formik.errors.confirmpassword)}
							helperText={formik.touched.confirmpassword && formik.errors.confirmpassword}
							sx={{
								mb: 2,
								"& .MuiOutlinedInput-root": {
									backgroundColor: "#FFFFFF",
									borderRadius: "20px",
									fontFamily: "Inter, sans-serif", fontSize: "0.875rem",
								},
							}}
						/>

						{/* Login Button */}
						<Button type="submit" fullWidth size="small" variant="contained" disabled={loading} sx={{ height: "45px", fontFamily: "Space Grotesk, sans-serif", mt: 3, py: 1.5, boxShadow: "none", textTransform: "none", color: "#000", borderRadius: "30px", bgcolor: "#5DCCBF", ":hover": { bgcolor: "#5DCCBF" } }}>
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