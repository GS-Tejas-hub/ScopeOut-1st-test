
import { Box, Button, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import MyProjectImage from "../../assets/myprojects.svg";

const TableEmptyState = (props: any) => {
	const { setOpen } = props;

	return (
		<Box
			sx={{
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				height: "75vh",
				mt: 3,
				p: 3,
				backgroundColor: "#FFF",
			}}
		>
			<img src={MyProjectImage} alt="Illustration" style={{ width: "150px", marginBottom: "0px" }} />
			<Typography
				sx={{
					fontFamily: "Space Grotesk, sans-serif",
					fontWeight: 600,
					color: "#000",
					mb: 1,
					fontSize: "1.125rem"
				}}
			>
				No Knowledge Base has been created Yet
			</Typography>
			<Typography
				variant="body2"
				sx={{
					fontFamily: "Inter, sans-serif",
					color: "#6B7280",
					textAlign: "center",
					maxWidth: "60%",
					mb: 3,
				}}
			>
				Knowledge documents are articles or FAQ that your SCOPEOUT agent can use
				to generate responses to user queries
			</Typography>
			<Button
				variant="contained"
				startIcon={<AddIcon />}
				sx={{ ml: 2, bgcolor: "#6048FF", textTransform: "none", borderRadius: "20px" }}
				onClick={() => setOpen(true)}
			>
				Create
			</Button>
		</Box>
	);
};

export default TableEmptyState;
