import { useState } from "react";
import {
	Typography,
	TextField,
	Button,
	Box,
	IconButton,
	Paper,
	Divider,
	SlideProps,
	Slide,
	AlertColor,
	SnackbarCloseReason,
	Snackbar,
	Alert,
	CircularProgress,
} from "@mui/material";
import { Grid2 as Grid } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import LoginImage from "../../assets/loginImage.png";
import Google from "../../assets/Google.png";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { createUser, isProfileExist, signInUser, getUser } from "../../api/auth";
import { useUser } from "../../context/UserContext";
import { auth, provider, signInWithPopup } from "../../firebaseConfig";

function SlideTransition(props: SlideProps) {
	return <Slide {...props} direction="left" />;
}

export default function SignIn() {
	const [showPassword, setShowPassword] = useState(false);
	const [open, setOpen] = useState(false);
	const [severity, setSeverity] = useState<AlertColor>("success");
	const [message, setMessage] = useState("");
	const [loading, setLoading] = useState(false);

	const navigate = useNavigate();
	const { setUser } = useUser();

	const formik = useFormik({
		initialValues: {
			email: "",
			password: "",
		},
		validationSchema: Yup.object({
			email: Yup.string().email("Invalid email format").required("Email is required"),
			password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
		}),
		onSubmit: async (values) => {
			try {
				const response = await signInUser({
					email: values.email,
					password: values.password,
				});
				setSeverity("success");
				setMessage(response.message || "Login successfully!");
				setOpen(true);
				if (response.accessToken) {
					localStorage.setItem("token", response.accessToken);
					localStorage.setItem("userid", response.user._id);
					
					// Fetch complete user profile and set in context
					try {
						const userProfile = await getUser(response.user._id);
						setUser({
							fullName: userProfile.user.fullName,
							email: userProfile.user.email,
							avatar: userProfile.user.avatar
						});
					} catch (profileError) {
						console.error("Failed to fetch user profile:", profileError);
						// Fallback to basic user data from login response
						setUser({
							fullName: response.user.fullName,
							email: response.user.email,
							avatar: response.user.avatar
						});
					}
				}
				setTimeout(() => {
					navigate("/");
				}, 1000);
			} catch (error) {
				setSeverity("error");
				// Handle both string errors (thrown from auth.ts) and error objects
				const errorMessage = typeof error === 'string' 
					? error 
					: (error as any).response?.data?.message || (error as any).message || "Something went wrong!";
				setMessage(errorMessage);
				setOpen(true);
			} finally {
				setLoading(false);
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

	const handleGoogleLogin = async () => {
		try {
			const result = await signInWithPopup(auth, provider);
			setLoading(true)
			const resp = await isProfileExist(result?.user?.email || "");
			if (resp) {
				setSeverity("success");
				setMessage(resp.message || "Login successfully!");
				setOpen(true);
				if (resp.accessToken) {
					localStorage.setItem("token", resp.accessToken);
					localStorage.setItem("userid", resp.user._id);
					localStorage.setItem("loginType", "google");
					
					// Fetch complete user profile and set in context
					try {
						const userProfile = await getUser(resp.user._id);
						setUser({
							fullName: userProfile.user.fullName,
							email: userProfile.user.email,
							avatar: userProfile.user.avatar
						});
					} catch (profileError) {
						console.error("Failed to fetch user profile:", profileError);
						// Fallback to basic user data from login response
						setUser({
							fullName: resp.user.fullName,
							email: resp.user.email,
							avatar: resp.user.avatar
						});
					}
				}
				setTimeout(() => {
					navigate("/");
				}, 1000);
			} else {
				const response = await createUser({
					fullName: result?.user?.displayName || "",
					email: result?.user?.email || "",
					password: result?.user?.email || "",
					avatar: result?.user?.photoURL || "",
					isEmailVerified: result?.user?.emailVerified
				});
				setSeverity("success");
				setMessage(response.message || "Login successfully!");
				setOpen(true);
				if (response.accessToken) {
					localStorage.setItem("token", response.accessToken);
					localStorage.setItem("userid", response.user._id);
					localStorage.setItem("loginType", "google");
					
					// Set user data in context (for new Google users)
					setUser({
						fullName: response.user.fullName,
						email: response.user.email,
						avatar: response.user.avatar
					});
				}
				setTimeout(() => {
					navigate("/");
				}, 1000);
			}

		} catch (error) {
			console.error("Error signing in: ", error);
		} finally {
			setLoading(false);
		}
	}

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
							Welcome back to
						</Typography>
						<Typography
							variant="h4"
							fontWeight="bold"
							sx={{ fontFamily: "Space Grotesk, sans-serif", display: "flex", justifyContent: "center", background: "linear-gradient(to right, #46A99E, #6359EE)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
						>
							Scopeout
						</Typography>
					</Box>

					<Typography sx={{ fontFamily: "STIX Two Text, sans-serif", color: "#000000", mb: 5 }}>Log in into your account to continue</Typography>

					{/* Google Login Button */}
					<Button fullWidth variant="outlined" sx={{ mb: 3, py: 1, textTransform: "none", color: "#000", fontFamily: "Space Grotesk, sans-serif", borderRadius: "20px", borderColor: "#C7CACD", backgroundColor: "#F7F8F9" }} onClick={handleGoogleLogin}>
						<img src={Google} alt="Google" style={{ marginRight: 8 }} />
						Continue with Google
					</Button>

					<Divider sx={{ mb: 5 }}><Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem" }}>or</Typography></Divider>

					<Box
						component="form"
						onSubmit={formik.handleSubmit}
					>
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
							<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 700, textDecoration: "underline", textDecorationStyle: "dotted", color: "#000000", cursor: "pointer" }} onClick={() => navigate('/forgot-password')}>Forgot Password?</Typography>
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

						{/* Login Button */}
						<Button type="submit" fullWidth size="small" variant="contained" disabled={loading} sx={{ fontFamily: "Space Grotesk, sans-serif", height: "45px", mt: 3, py: 1.5, boxShadow: "none", textTransform: "none", borderRadius: "30px", bgcolor: "#5DCCBF", ":hover": { bgcolor: "#5DCCBF" } }}>
							{loading ? (
								<CircularProgress size={24} sx={{ color: "#fff" }} /> // Show loader
							) : (
								"Log in"
							)}
						</Button>

						{/* Signup Link */}
						<Typography sx={{ mt: 2, textAlign: "center", fontFamily: "Inter, sans-serif", fontSize: "0.875rem", color: "#000000" }} onClick={() => navigate("/signup")}>
							Don't have an account? <span style={{ textDecoration: "underline", textDecorationStyle: "dotted", color: "#5DCCBF", cursor: "pointer", fontFamily: "STIX Two Text, sans-serif", }}>Sign up</span>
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