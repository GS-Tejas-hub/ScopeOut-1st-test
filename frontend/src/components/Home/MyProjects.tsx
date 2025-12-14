import { Box, Typography, Button } from "@mui/material";
import GridViewIcon from "@mui/icons-material/GridView";
import ListIcon from "@mui/icons-material/List";
import { useState } from "react";
import RenameModal from "./RenameModal";
import ProjectListView from "./ProjectListView";
import ProjectMenuView from "./ProjectMenuView";
import EmptyProjectScreen from "./EmptyProjectScreen";
import { deleteProjectById, updateProjectById } from "../../api/projects";
import DeleteModal from "./DeleteModal";

export default function MyProjects(props: any) {
	const { projects, setRender, setAlertOpen, setSeverity, setMessage, setLoading } = props;
	const [view, setView] = useState("grid");
	const [name, setName] = useState("");
	const [renameOpen, setRenameOpen] = useState(false);
	const [deleteOpen, setDeleteOpen] = useState(false);
	const [selectedProject, setSelectedProject] = useState<any>(null);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const open = Boolean(anchorEl);

	const handleClick = (event: React.MouseEvent<HTMLElement>, project: any) => {
		setAnchorEl(event.currentTarget);
		setSelectedProject(project);
	};

	const handleClose = () => {
		setAnchorEl(null);
	};

	const handleRename = (project: any) => {
		handleClose();
		setRenameOpen(true);
		setName(project.project_name);
	}

	const handleDelete = () => {
		handleClose();
		setDeleteOpen(true);
	}

	const handleProjectDelete = async () => {
		setLoading(true);
		try {
			if (selectedProject) {
				const response = await deleteProjectById(selectedProject._id as string);
				console.log("Project deleted successfully:", response);
				setSeverity("success");
				setMessage("Deleted Successfully!");
				setAlertOpen(true);
				setRenameOpen(false)
			} else {
				console.error("No project selected");
				setSeverity("error");
				setMessage("No project selected!");
				setAlertOpen(true);
			}
			setRender();
		} catch (error) {
			console.error('Error fetching projects:', error);
			setSeverity("error");
			setMessage((error as any).response?.data?.message || "Something went wrong!");
			setAlertOpen(true);
		} finally {
			setLoading(false);
		}
	};

	const handleSave = async () => {
		setLoading(true);
		try {
			if (selectedProject) {
				const response = await updateProjectById(selectedProject._id as string, {
					project_name: name,
				});
				console.log("Project updated successfully:", response);
				setSeverity("success");
				setMessage("Renamed Successfully!");
				setAlertOpen(true);
				setRenameOpen(false)
			} else {
				console.error("No project selected");
				setSeverity("error");
				setMessage("No project selected!");
				setAlertOpen(true);
			}
			setRender();
		} catch (error) {
			console.error('Error fetching projects:', error);
			setSeverity("error");
			setMessage((error as any).response?.data?.message || "Something went wrong!");
			setAlertOpen(true);
		} finally {
			setLoading(false);
		}
	};

	return (
		<Box sx={{ p: 4, backgroundColor: "#F5F6F7", mt: 2 }}>

			<Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
				<Typography variant="h5" fontWeight="bold" sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.125rem" }}>
					My Projects
				</Typography>
				<Box>
					<Button size="small" onClick={() => setView('list')} variant="contained" sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.75rem", backgroundColor: view === "list" ? "#6048FF" : "transparent", textTransform: "none", fontWeight: "500", borderRadius: "20px", px: 3, py: 1, color: view === "list" ? "white" : "black", boxShadow: "none" }}>
						<ListIcon sx={{ fontSize: 18, mr: 1 }} /> List
					</Button>
					<Button size="small" onClick={() => setView('grid')} variant="contained" sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.75rem", backgroundColor: view === "grid" ? "#6048FF" : "transparent", textTransform: "none", fontWeight: "500", borderRadius: "20px", px: 3, py: 1, color: view === "grid" ? "white" : "black", boxShadow: "none" }}>
						<GridViewIcon sx={{ fontSize: 18, mr: 1 }} /> Grid
					</Button>
				</Box>
			</Box>

			{/* Centered Content */}
			{projects.length === 0 && <EmptyProjectScreen />}

			{projects.length > 0 && view === "grid" &&
				<ProjectMenuView projects={projects} handleClick={handleClick} anchorEl={anchorEl} open={open} handleClose={handleClose} handleRename={handleRename} handleDelete={handleDelete} selectedProject={selectedProject} />
			}
			{projects.length > 0 && view === "list" && (
				<ProjectListView projects={projects} handleClick={handleClick} anchorEl={anchorEl} open={open} handleClose={handleClose} handleRename={handleRename} handleDelete={handleDelete} selectedProject={selectedProject} />
			)}

			{/* Rename Modal */}
			<RenameModal name={name} renameOpen={renameOpen} setRenameOpen={setRenameOpen} handleSave={handleSave} setName={setName} />

			{/* Delete Modal */}
			<DeleteModal deleteOpen={deleteOpen} setDeleteOpen={setDeleteOpen} selectedProject={selectedProject} handleDelete={handleProjectDelete} />
		</Box>
	);
}
