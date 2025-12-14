import { Box, Button, Checkbox, Chip, Typography } from "@mui/material"

const CurrentUsing = () => {
	return (
		<Box
			sx={{
				padding: "16px",
				borderRadius: "10px",
				border: "1px solid #E0E0E0",
				backgroundColor: "white",
				fontFamily: "'Inter', sans-serif",
			}}
		>
			<Box>
				<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
					<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", fontWeight: 500, textAlign: "left", color: "#797979", mb: 1, display: "flex", alignItems: "center" }}>
						Currently using:{" "}
						<Chip
							label="Material Design System"
							sx={{
								backgroundColor: "#C7E6DF",
								color: "#2B776E",
								fontWeight: 500,
								fontSize: "12px",
								p: 0,
								ml: 1,
								borderRadius: "8px",
							}}
						/>
					</Typography>
					<Box sx={{ display: "flex", alignItems: "center" }}>
						<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", fontWeight: 500, color: "#797979", }} >
							Last Synced:Feb 25, 2025, 10:45 AM
						</Typography>
						<Button
							variant="contained"
							sx={{
								backgroundColor: "#5DCCBF",
								color: "#000000",
								fontFamily: "Inter, sans-serif",
								fontSize: "0.75rem",
								fontWeight: 500,
								textTransform: "none",
								borderRadius: "20px",
								boxShadow: "none", ml: 1,
								"&:hover": { backgroundColor: "#6CBAAD" },
							}}
						>
							Sync Now
						</Button>
					</Box>
				</Box>

				<Box sx={{ display: "flex", gap: "40px", mt: 1, textAlign: "left" }}>
					<Box>
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", fontWeight: 600 }}>120</Typography>
						<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", color: "#757575" }}>Total Tokens</Typography>
					</Box>
					<Box>
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", fontWeight: 600 }}>40</Typography>
						<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", color: "#757575" }}>Components</Typography>
					</Box>
					<Box>
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", fontWeight: 600 }}>14</Typography>
						<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", color: "#757575" }}>Categories</Typography>
					</Box>
				</Box>

				<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
					<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", color: "#757575", mt: 4, textAlign: "left" }}>
						Source: <span style={{ fontWeight: 600, textDecoration: "underline dotted", color: "#000000" }}>View</span>
						&nbsp;&nbsp; Current Version: Version 2.1 &nbsp;
						<span style={{ fontWeight: 600, textDecoration: "underline dotted", color: "#000000" }}>View History</span>
					</Typography>
					<Box sx={{ display: "flex", alignItems: "center", mt: 4 }}>
						<Checkbox defaultChecked size="small" sx={{ color: "#6C63FF" }} />
						<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", color: "#172B4D" }}>
							Auto-sync on changes
						</Typography>
					</Box>
				</Box>
			</Box>
		</Box>
	)
}

export default CurrentUsing