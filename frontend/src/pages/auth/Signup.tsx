import { useState } from "react";
import {
	Typography,
	TextField,
	Button,
	Box,
	IconButton,
	Paper,
	Divider,
	Checkbox,
	SnackbarCloseReason,
	Snackbar,
	Alert,
	SlideProps,
	Slide,
	CircularProgress,
} from "@mui/material";
import { Grid2 as Grid } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import LoginImage from "../../assets/loginImage.png";
import Google from "../../assets/Google.png";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { AlertColor } from "@mui/material";
import { signUpUser } from "../../api/auth";

function SlideTransition(props: SlideProps) {
	return <Slide {...props} direction="left" />;
}

export default function SignUp() {
	const [showPassword, setShowPassword] = useState(false);
	const [open, setOpen] = useState(false);
	const [severity, setSeverity] = useState<AlertColor>("success");
	const [message, setMessage] = useState("");
	const [loading, setLoading] = useState(false);

	const navigate = useNavigate();

	const formik = useFormik({
		initialValues: {
			fullName: "",
			email: "",
			password: "",
			agree: false,
		},
		validationSchema: Yup.object({
			fullName: Yup.string().required("Full Name is required"),
			email: Yup.string().email("Invalid email format").required("Email is required"),
			password: Yup.string().min(8, "Password should be 8 characters long.").required("Password is required"),
			agree: Yup.boolean().oneOf([true], "You must agree to the terms and conditions"),
		}),
		onSubmit: async (values) => {
			if (!values.agree) {
				setSeverity("error");
				setMessage("You must agree to the terms and conditions");
				setOpen(true);
				return;
			}
			setLoading(true);
			try {
				const response = await signUpUser({
					fullName: values.fullName,
					email: values.email,
					password: values.password,
				});
				setSeverity("success");
				setMessage(response.message || "Account created successfully!");
				setOpen(true);
				if (response.token) {
					localStorage.setItem("token", response.token);
				}
				navigate("/email-confirmation");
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


			// console.log("Form Values:", values);
			// setSeverity("success");
			// setMessage("Account created successfully!");
			// setOpen(true);
			// navigate("/verify-email");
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
			<Grid size={6} sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
				<Paper sx={{ width: 480, p: 4, borderRadius: 3, boxShadow: "none", }}>
					<Box sx={{ display: "flex", alignItems: "center", justifyContent: "start", mb: 1 }}>
						<Typography
							variant="h4"
							fontWeight="bold"
							sx={{ fontFamily: "Space Grotesk, sans-serif", display: "flex", justifyContent: "start", color: "#000000", mr: 1.5 }}
						>
							Welcome to
						</Typography>
						<Typography
							variant="h4"
							fontWeight="bold"
							sx={{ fontFamily: "Space Grotesk, sans-serif", display: "flex", justifyContent: "center", background: "linear-gradient(to right, #46A99E, #6359EE)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
						>
							Scopeout
						</Typography>
					</Box>

					<Typography sx={{ fontFamily: "STIX Two Text, sans-serif", color: "#000000", mb: 5 }}>Product & Design strategy tool rather than just a generator</Typography>

					{/* Google Login Button */}
					<Button fullWidth variant="outlined" sx={{ mb: 3, py: 1, textTransform: "none", color: "#000", fontFamily: "Space Grotesk, sans-serif", borderRadius: "20px", borderColor: "#C7CACD", backgroundColor: "#F7F8F9" }}>
						<img src={Google} alt="Google" style={{ marginRight: 8 }} />
						Continue with Google
					</Button>

					<Divider sx={{ mb: 2 }}><Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem" }}>or</Typography></Divider>

					<Box
						component="form"
						onSubmit={formik.handleSubmit}
					>
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.125rem", color: "#000000", mb: 2 }}>Create your account</Typography>

						{/* FullName Field */}
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#000000", mb: 1 }}>Full Name</Typography>
						<TextField
							fullWidth
							size="small"
							placeholder="Full Name"
							name="fullName"
							variant="outlined"
							value={formik.values.fullName}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							error={formik.touched.fullName && Boolean(formik.errors.fullName)}
							helperText={formik.touched.fullName && formik.errors.fullName}
							sx={{
								mb: 2,
								"& .MuiOutlinedInput-root": {
									borderRadius: "20px",
								},
							}}
						/>

						{/* Email Field */}
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#000000", mb: 1 }}>Email Address</Typography>
						<TextField
							fullWidth
							size="small"
							placeholder="Email"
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
									borderRadius: "20px",
								},
							}}
						/>

						{/* Password Input */}
						<Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
							<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#000000", }}>Password</Typography>
						</Box>
						<TextField
							placeholder="Password"
							size="small"
							name="password"
							type={showPassword ? "text" : "password"}
							value={formik.values.password}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							error={formik.touched.password && Boolean(formik.errors.password)}
							helperText={formik.touched.password && formik.errors.password}
							fullWidth
							InputProps={{
								endAdornment: (
									<IconButton onClick={() => setShowPassword(!showPassword)}>
										{showPassword ? <Visibility /> : <VisibilityOff />}
									</IconButton>
								),
							}}
							sx={{
								mb: 2,
								"& .MuiOutlinedInput-root": {
									borderRadius: "20px",
								},
							}}
						/>

						{/* Terms and Conditions */}
						<Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", mt: 2 }}>
							<Checkbox
								checked={formik.values.agree}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								name="agree"
								sx={{
									color: "#5DCCBF", // Default color
									"&.Mui-checked": {
										color: "#5DCCBF", // Color when checked
									},
								}}
							/>
							<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", color: "#000000" }}>
								By signing up you agree to our <span style={{ color: "#5DCCBF", cursor: "pointer", textDecoration: "underline", textDecorationStyle: "dotted", fontFamily: "STIX Two Text, sans-serif" }}>T&C</span> and <span style={{ color: "#5DCCBF", cursor: "pointer", textDecoration: "underline", textDecorationStyle: "dotted", fontFamily: "STIX Two Text, sans-serif" }}>privacy policy</span>
							</Typography>
						</Box>
						<Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", }}>
							{formik.touched.agree && formik.errors.agree && (
								<Typography sx={{ color: "red", fontSize: "0.75rem" }}>
									{formik.errors.agree}
								</Typography>
							)}
						</Box>

						{/* Login Button */}
						<Button
							type="submit"
							fullWidth
							size="small"
							variant="contained"
							disabled={loading} // Disable button while loading
							sx={{
								height: "45px",
								fontFamily: "Space Grotesk, sans-serif",
								mt: 3,
								py: 1.5,
								boxShadow: "none",
								textTransform: "none",
								borderRadius: "30px",
								bgcolor: "#5DCCBF",
								":hover": { bgcolor: "#5DCCBF" },
							}}
						>
							{loading ? (
								<CircularProgress size={24} sx={{ color: "#fff" }} /> // Show loader
							) : (
								"Create Account"
							)}
						</Button>

						{/* Signup Link */}
						<Typography sx={{ mt: 2, textAlign: "center", fontFamily: "Inter, sans-serif", fontSize: "0.875rem", color: "#000000" }} onClick={() => navigate("/signin")}>
							Already have an account? <span style={{ textDecoration: "underline", textDecorationStyle: "dotted", color: "#5DCCBF", cursor: "pointer", fontFamily: "STIX Two Text, sans-serif", }}>Sign in</span>
						</Typography>
					</Box>
				</Paper>
			</Grid>

			{/* Right Section - Image */}
			<Grid size={6} sx={{ display: { xs: "none", md: "flex" }, backgroundImage: `url(${LoginImage})`, backgroundRepeat: "no-repeat", backgroundSize: "cover", borderRadius: "20px", alignItems: "center", justifyContent: "center", p: 0.5 }}>
			</Grid>
		</Grid >
	);
}