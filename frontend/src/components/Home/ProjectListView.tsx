import { Box, IconButton, Menu, MenuItem, Typography } from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { formatTimeAgo } from '../../utils/functions';
import { useNavigate } from 'react-router-dom';

const ProjectListView = (props: any) => {
    const { projects, handleClick, anchorEl, open, handleClose, handleRename, handleDelete, selectedProject } = props
    const navigate = useNavigate();

    const handleProjectClick = (project: any) => {
        navigate(`/blank-canvas?projectId=${project._id}`);
    };

    return (
        <Box mt={2}>
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: "2fr 1fr 1fr 50px",
                    alignItems: "center",
                    p: 2,
                    pl: 0,
                    fontWeight: "bold",
                    fontSize: "0.75rem",
                    color: "#575757",
                }}
            >
                <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", }}>Name</Typography>
                <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", }}>Last Modified</Typography>
                <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", }}>Created</Typography>
                <Typography></Typography>
            </Box>

            {projects.map((project: any) => (
                <Box
                    key={project._id}
                    sx={{
                        display: "grid",
                        gridTemplateColumns: "2fr 1fr 1fr 50px",
                        alignItems: "center",
                        p: 2,
                        pl: 0,
                        borderRadius: "8px",
                        "&:hover": { backgroundColor: "#F5F5F5", cursor: "pointer" },
                    }}
                    onClick={() => handleProjectClick(project)}
                >
                    {/* Name Column */}
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                        <img
                            src={project.thumbail}
                            alt="Project"
                            style={{ width: "98px", height: "55px", borderRadius: "8px", marginRight: "12px" }}
                        />
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 500, fontSize: "0.875rem", color: "#000" }}>
                            {project.project_name}
                        </Typography>
                    </Box>

                    {/* Last Modified Column */}
                    <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 500, color: "#000" }}>
                        {formatTimeAgo(project.updatedAt)}
                    </Typography>

                    {/* Created Column */}
                    <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 500, color: "#000" }}>
                        {formatTimeAgo(project.createdAt)}
                    </Typography>

                    {/* More Options */}
                    <IconButton onClick={(event) => {
                        event.stopPropagation();
                        handleClick(event, project);
                    }} sx={{ color: "black" }}>
                        <MoreVertIcon />
                    </IconButton>

                    {/* Menu */}
                    <Menu
                        anchorEl={anchorEl}
                        open={open}
                        onClose={handleClose}
                        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                        transformOrigin={{ vertical: "top", horizontal: "right" }}
                        sx={{ mt: 1, borderRadius: "8px" }}
                    >
                        <MenuItem onClick={() => handleRename(selectedProject)}>
                            <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, }}>Rename</Typography>
                        </MenuItem>
                        <MenuItem onClick={() => handleDelete(selectedProject)}>
                            <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, }}>Delete</Typography>
                        </MenuItem>
                    </Menu>
                </Box>
            ))}
        </Box>)
}

export default ProjectListView