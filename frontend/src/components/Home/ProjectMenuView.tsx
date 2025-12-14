import { Box, IconButton, Menu, MenuItem, Typography } from "@mui/material"
import { formatTimeAgo } from "../../utils/functions"
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useNavigate } from 'react-router-dom';

const ProjectMenuView = (props: any) => {
    const { projects, handleClick, anchorEl, open, handleClose, handleRename, handleDelete, selectedProject } = props
    const navigate = useNavigate();

    const handleProjectClick = (project: any) => {
        navigate(`/blank-canvas?projectId=${project._id}`);
    };

    return (
        <Box display="flex" flexWrap="wrap" justifyContent="flex-start" gap="20px" mt={2}>
            {projects.map((project: any) => (
                <Box key={project._id} sx={{ width: "calc(25% - 15px)", mb: 3 }}>
                    <Box>
                        <img
                            src={project.thumbail}
                            alt="Project"
                            style={{ width: "100%", height: "170px", borderRadius: "10px", cursor: "pointer" }}
                            onClick={() => handleProjectClick(project)}
                        />
                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", }}>
                            <Box sx={{ cursor: "pointer" }} onClick={() => handleProjectClick(project)}>
                                <Typography variant="h6" fontWeight="bold" mt={1} sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem" }}>
                                    {project.project_name}
                                </Typography>
                                <Typography variant="body2" color="#575757" sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.625rem" }}>
                                    {formatTimeAgo(project.updatedAt)}
                                </Typography>
                            </Box>
                            <Box>
                                <IconButton onClick={(event) => {
                                    event.stopPropagation();
                                    handleClick(event, project);
                                }} sx={{ marginLeft: "-5px", padding: '8px', color: 'black' }}>
                                    <MoreVertIcon />
                                </IconButton>
                                <Menu
                                    anchorEl={anchorEl}
                                    open={open}
                                    onClose={handleClose}
                                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                                    sx={{ mt: 1, borderRadius: '8px', width: '250px' }}
                                >
                                    <MenuItem onClick={() => handleRename(selectedProject)} sx={{ width: '170px' }}>
                                        <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, }}>
                                            Rename
                                        </Typography>
                                    </MenuItem>
                                    <MenuItem onClick={() => handleDelete(selectedProject)} sx={{ width: '170px' }}>
                                        <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, }}>
                                            Delete
                                        </Typography>
                                    </MenuItem>
                                </Menu>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            ))}
        </Box>
    )
}

export default ProjectMenuView