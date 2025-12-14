import { useEffect, useState } from "react";
import {
	Typography,
	Button,
	Box,
	Paper,
	SlideProps,
	Slide,
	AlertColor,
	SnackbarCloseReason,
	Snackbar,
	Alert,
	FormControl,
	Select,
	MenuItem,
	CircularProgress,
} from "@mui/material";
import { Grid2 as Grid } from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useLocation, useNavigate } from "react-router-dom";
import { Roles, Sources } from "../../utils/constants";
import { verifyEmail } from "../../api/auth";

function SlideTransition(props: SlideProps) {
	return <Slide {...props} direction="left" />;
}

export default function VerifyEmail() {
	const [open, setOpen] = useState(false);
	const [severity, setSeverity] = useState<AlertColor>("success");
	const [message, setMessage] = useState("");
	const [loading, setLoading] = useState(false);
	const [verifyToken, setVerifyToken] = useState("");

	const navigate = useNavigate();
	const location = useLocation();

	const formik = useFormik({
		initialValues: {
			role: "",
			source: "",
		},
		validationSchema: Yup.object({
			role: Yup.string().required("Role is required"),
		}),
		onSubmit: async (values) => {
			setLoading(true);
			try {
				const response = await verifyEmail({
					token: verifyToken,
					role: values.role,
					source: values.source,
				});
				setSeverity("success");
				setMessage(response.message || "Account created successfully!");
				setOpen(true);
				navigate("/");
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
		const queryParams = new URLSearchParams(location.search);
		const _verifyToken = queryParams.get("token");

		if (!_verifyToken) {
			setSeverity("error");
			setMessage("Invalid verification link!");
			// navigate("/error"); // Redirect to an error page
		} else {
			console.log("Token:", _verifyToken);
			setVerifyToken(_verifyToken || "");
		}
	}, [location.search, navigate]);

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

					<Box
						component="form"
						onSubmit={formik.handleSubmit}
						sx={{ border: "1px solid #E0E0E0", background: "#FBFBFB", borderRadius: "20px", p: 4, mt: 5, boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.05)", }}
					>
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", color: "#000000", fontWeight: 700, mb: 4 }}>Let’s set your workspace</Typography>
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#000000", mb: 1 }}>What’s your role?</Typography>
						<FormControl fullWidth>
							<Select
								id="demo-simple-select"
								value={formik.values.role}
								name="role"
								onChange={formik.handleChange}
								error={formik.touched.role && Boolean(formik.errors.role)}
								fullWidth
								size="small"
								displayEmpty
								inputProps={{ "aria-label": "Without label" }}
								sx={{
									borderRadius: "20px",
									bgcolor: "#FFFFFF",
									border: "1px solid #E0E0E0",
									fontFamily: "Inter, sans-serif",
									fontSize: "0.875rem",
									color: "#000000",
									mt: 1,
									boxShadow: "none",
									"&:hover": {
										borderColor: "black", // Border color on hover
									},
									"&.Mui-focused": {
										borderColor: "black", // Border color when focused
									},
									"& .MuiOutlinedInput-notchedOutline": {
										border: "none", // Removes default outline
									},
									"&.Mui-focused .MuiOutlinedInput-notchedOutline": {
										border: "1px solid black", // Border on focus
									}
								}}
							>
								<MenuItem value="" disabled>Select a role</MenuItem>
								{Roles.map(item => <MenuItem sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", }} key={item.value} value={item.value}>{item.label}</MenuItem>)}
							</Select>
							<Box sx={{ display: "flex", alignItems: "center", justifyContent: "start", }}>
								{formik.touched.role && formik.errors.role && (
									<Typography sx={{ color: "red", fontSize: "0.75rem" }}>
										{formik.errors.role}
									</Typography>
								)}
							</Box>
						</FormControl>

						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#000000", mt: 4, mb: 1 }}>Where did you hear about us?</Typography>
						<FormControl fullWidth>
							<Select
								id="demo-simple-select"
								value={formik.values.source}
								name="source"
								onChange={formik.handleChange}
								error={formik.touched.source && Boolean(formik.errors.source)}
								fullWidth
								size="small"
								displayEmpty
								inputProps={{ "aria-label": "Without label" }}
								sx={{
									borderRadius: "20px",
									bgcolor: "#FFFFFF",
									border: "1px solid #E0E0E0",
									fontFamily: "Inter, sans-serif",
									fontSize: "0.875rem",
									color: "#000000",
									mt: 1,
									boxShadow: "none",
									"&:hover": {
										borderColor: "black", // Border color on hover
									},
									"&.Mui-focused": {
										borderColor: "black", // Border color when focused
									},
									"& .MuiOutlinedInput-notchedOutline": {
										border: "none", // Removes default outline
									},
									"&.Mui-focused .MuiOutlinedInput-notchedOutline": {
										border: "1px solid black", // Border on focus
									}
								}}
							>
								<MenuItem value="" disabled>Choice</MenuItem>
								{Sources.map(item => <MenuItem sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", }} key={item.value} value={item.value}>{item.label}</MenuItem>)}
							</Select>
							<Box sx={{ display: "flex", alignItems: "center", justifyContent: "start", }}>
								{formik.touched.source && formik.errors.source && (
									<Typography sx={{ color: "red", fontSize: "0.75rem" }}>
										{formik.errors.source}
									</Typography>
								)}
							</Box>
						</FormControl>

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
								"Set workspace"
							)}
						</Button>

					</Box>
				</Paper>
			</Grid>
		</Grid >
	);
}