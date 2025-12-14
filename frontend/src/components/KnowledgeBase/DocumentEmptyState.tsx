
import { Box, Button, Divider, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import MyProjectImage from "../../assets/myprojects.svg";
import { changeCategory } from "../../api/knowledgeBase";

const DocumentEmptyState = (props: any) => {
	const { setOpen, id, setSeverity, setMessage, setAlertOpen, setLoading, setRender } = props;

	const handleSaveDraft = async () => {
		try {
			if (!id) {
				throw new Error("Knowledge base ID is required.");
			}
			const response = await changeCategory(id, 'draft');
			console.log("Saved as draft successfully:", response);
			setSeverity("success");
			setMessage("Saved as draft successfully!");
			setAlertOpen(true);
			setOpen(false)
			setRender(true)
		} catch (error) {
			console.log(error)
			setSeverity("error");
			setMessage((error as any).response?.data?.message || "Something went wrong!");
			setAlertOpen(true);
		} finally {
			setLoading(false);
		}
	};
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
				No Knowledge Documents has been created Yet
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
				Add Documents
			</Button>

			<Divider sx={{ width: "100%", mt: 30, mb: 4 }} />
			<Box sx={{ display: "flex", width: "100%", gap: 2, justifyContent: "end" }}>
				<Button
					variant="outlined"
					sx={{
						borderColor: "#2D8C8C",
						color: "#2D8C8C",
						fontFamily: "Inter, sans-serif",
						textTransform: "none",
						borderRadius: "24px",
						px: 3,
						width: "150px",
						"&:hover": { borderColor: "#1E6D6D", color: "#1E6D6D" },
					}}
					onClick={handleSaveDraft}
				>
					Save as Draft
				</Button>
				<Button
					variant="contained"
					disabled
					sx={{
						backgroundColor: "#D1D5DB",
						color: "#6B7280",
						fontFamily: "Inter, sans-serif",
						textTransform: "none",
						borderRadius: "24px",
						px: 3,
						width: "150px",
					}}
				>
					Save
				</Button>
			</Box>
		</Box>
	);
};

export default DocumentEmptyState;
