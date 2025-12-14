import { useState } from "react";
import { Box, Typography, Tabs, Tab, TextField, Button } from "@mui/material";

const CustomDesign = () => {
	const [tab, setTab] = useState(0);
	return (
		<Box
			sx={{
				border: "1px solid #A0A0A0",
				borderRadius: "8px",
				p: 3,
				pt: 1,
				backgroundColor: "#F8F9FB",
			}}
		>
			<Tabs value={tab} onChange={(_, newValue) => setTab(newValue)} sx={{ borderBottom: "1px solid #575757" }}>
				<Tab
					label="Import from Figma"
					sx={{
						textTransform: "none",
						fontFamily: "Inter, serif",
						fontWeight: tab === 0 ? 600 : 400,
						color: tab === 0 ? "#6048FF" : "#666",
					}}
				/>
				<Tab
					label="Import from Web URL"
					sx={{
						textTransform: "none",
						fontFamily: "Inter, serif",
						fontWeight: tab === 1 ? 600 : 400,
						color: tab === 1 ? "#6048FF" : "#666",
					}}
				/>
			</Tabs>
			<Box sx={{ width: tab === 0 ? "140px" : "180px", transition: "width 0.3s", }} />

			{tab == 0 && <Box sx={{ mt: 3, display: "flex", flexDirection: "column", gap: 2 }}>
				<Box sx={{ display: "flex", gap: 2 }}>
					<Box sx={{ flex: 1 }}>
						<Typography sx={{ fontFamily: "Space Grotesk, serif", fontWeight: 400, fontSize: "0.875rem", textAlign: "left" }}>Figma API Token</Typography>
						<TextField
							fullWidth
							placeholder="Enter your Figma API Key"
							size="small"
							sx={{
								mt: 1,
								borderRadius: "50px",
								backgroundColor: "#fff",
								"& .MuiOutlinedInput-root": {
									borderRadius: "50px",
									fontSize: "0.875rem",
								},
								"& .MuiInputBase-input": {
									fontFamily: "Inter, sans-serif",
									fontSize: "0.875rem",
								},
							}}
						/>
						<Typography sx={{ textAlign: "left", fontFamily: "Inter, sans-serif", fontSize: "0.875rem", fontStyle: "italic", color: "#9E9E9E", mt: 0.5 }}>
							Get your token from Figma account settings
						</Typography>
					</Box>

					<Box sx={{ flex: 1 }}>
						<Typography sx={{ fontFamily: "Space Grotesk, serif", fontWeight: 400, fontSize: "0.875rem", textAlign: "left" }}>Figma File URL</Typography>
						<TextField
							fullWidth
							placeholder="https://www.figma.com/file/..."
							size="small"
							sx={{
								mt: 1,
								borderRadius: "50px",
								backgroundColor: "#fff",
								"& .MuiOutlinedInput-root": {
									borderRadius: "50px",
									fontSize: "0.875rem",
								},
								"& .MuiInputBase-input": {
									fontFamily: "Inter, sans-serif",
									fontSize: "0.875rem",
								},
							}}
						/>
						<Typography sx={{ textAlign: "left", fontFamily: "Inter, sans-serif", fontSize: "0.875rem", fontStyle: "italic", color: "#9E9E9E", mt: 0.5 }}>
							e.g., https://www.figma.com/file/...
						</Typography>
					</Box>
				</Box>
				<Button
					variant="contained"
					sx={{
						alignSelf: "flex-end",
						backgroundColor: "#69C6B8",
						color: "#000",
						borderRadius: "24px",
						textTransform: "none",
						boxShadow: "none",
						px: 3,
						"&:hover": { backgroundColor: "#5AB4A8" },
						"& .MuiButton-root": { fontFamily: "Space Grotesk, sans-serif" },
					}}
				>
					Import from Figma
				</Button>
			</Box>}
			{tab == 1 && <Box sx={{ mt: 3, display: "flex", flexDirection: "column", gap: 2 }}>
				<Box sx={{ display: "flex" }}>
					<Box sx={{ flex: 1 }}>
						<Typography sx={{ fontFamily: "Space Grotesk, serif", fontWeight: 400, fontSize: "0.875rem", textAlign: "left" }}>URL to CSS or Design Tokens</Typography>
						<TextField
							fullWidth
							placeholder="https://example.com/styles.css"
							size="small"
							sx={{
								mt: 1,
								borderRadius: "50px",
								backgroundColor: "#fff",
								"& .MuiOutlinedInput-root": {
									borderRadius: "50px",
									fontSize: "0.875rem",
								},
								"& .MuiInputBase-input": {
									fontFamily: "Inter, sans-serif",
									fontSize: "0.875rem",
								},
							}}
						/>
						<Typography sx={{ textAlign: "left", fontFamily: "Inter, sans-serif", fontSize: "0.875rem", fontStyle: "italic", color: "#9E9E9E", mt: 0.5 }}>
							e.g., https://example.com/styles.css
						</Typography>
					</Box>
				</Box>
				<Button
					variant="contained"
					sx={{
						alignSelf: "flex-end",
						backgroundColor: "#69C6B8",
						color: "#000",
						borderRadius: "24px",
						textTransform: "none",
						boxShadow: "none",
						fontFamily: "Space Grotesk, sans-serif",
						px: 3,
						"&:hover": { backgroundColor: "#5AB4A8" },
						"& .MuiButton-root": { fontFamily: "Space Grotesk, sans-serif" },
					}}
				>
					Import from Figma
				</Button>
			</Box>}
		</Box>
	)
}

export default CustomDesign