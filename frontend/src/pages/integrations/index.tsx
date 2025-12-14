import { Box, Button, Typography, TextField } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import DesignSystem from "../../components/Integration/DesignSystem";
import DataSourcce from "../../components/Integration/DataSource";


export default function Integrations() {

	return (
		<Box>
			{/* Header */}
			<Box display="flex" justifyContent="space-between" alignItems="center" sx={{ background: "#FFFFFF", p: 2, textAlign: "center", ml: "-27px", mr: "-35px", pl: 4 }}>
				<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", fontWeight: "bold" }}>
					Integrate your platforms
				</Typography>
				<Box display="flex" alignItems="center">
					<Box sx={{ display: "flex", alignItems: "center", bgcolor: "#f4f4f4", borderRadius: 50, px: 1, background: "#F1F2F4", border: "1px solid #F1F2F4" }}>
						<SearchIcon fontSize="small" sx={{ color: "gray", mr: 1, }} />
						<TextField
							variant="standard"
							placeholder="Search for a template"
							InputProps={{ disableUnderline: true }}
							sx={{ width: 200, fontSize: "0.875rem" }}
						/>
					</Box>
					<Button
						variant="contained"
						startIcon={<AddIcon />}
						sx={{ ml: 2, bgcolor: "#6048FF", textTransform: "none", borderRadius: "20px", boxShadow: "none" }}
					>
						Add
					</Button>
				</Box>
			</Box>
			<Box sx={{ textAlign: "center", pt: 0 }}>
				<DataSourcce />
				<DesignSystem />
			</Box>
		</Box >
	);
}
