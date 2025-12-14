import { Box, Typography } from "@mui/material"
import MyProjectImage from "../../assets/myprojects.svg";

const EmptyProjectScreen = () => {
    return (
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" >
            <img src={MyProjectImage} alt="Illustration" style={{ width: "200px", marginBottom: "20px" }} />
            <Typography variant="h6" fontWeight="bold" textAlign="center">
                Solve your next design challenge with AI
            </Typography>
            <Typography variant="body2" color="#575757" textAlign="center">
                Start with AI, play with blank canvas or use a template
            </Typography>
        </Box>
    )
}

export default EmptyProjectScreen