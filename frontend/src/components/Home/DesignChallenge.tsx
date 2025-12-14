import { Card, CardContent, Typography, Grid, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { createProject } from "../../api/projects";

const challengeCards = [
    {
        id: 1,
        title: "Start with AI",
        description: "Generate problem solving workflow",
        tag: "Recommended for beginners",
        tagColor: "#F7C769",
        borderColor: "#F7C769",
    },
    {
        id: 2,
        title: "Create blank canvas",
        description: "Build your own innovation engines",
        tag: "For advance users",
        tagColor: "#D1AEFF",
        borderColor: "#D1AEFF",
        //disabled: true,
    },
    {
        id: 3,
        title: "Use a template",
        description: "Use tribal knowledge to ship faster",
        tag: "For Faster Delivery",
        tagColor: "#B4EAE5",
        borderColor: "#B4EAE5",
        disabled: true,
    },
];

const DesignChallenge = () => {

    const navigate = useNavigate();

    const handleClick = async (id: number) => {
        switch (id) {
            case 1:
                const uuid = crypto.randomUUID();
                navigate(`/home/start-with-ai/${uuid}`)
                break;

            case 2:
                try {
                    // Create a new untitled project immediately
                    const newProject = await createProject({
                        project_name: "Untitled"
                    });
                    console.log('Project created successfully:', newProject);
                    // Navigate to blank canvas with the new project ID
                    navigate(`/blank-canvas?projectId=${newProject._id}`);
                } catch (error) {
                    console.error('Failed to create project:', error);
                    // Fallback: navigate to blank canvas without project ID
                    navigate('/blank-canvas');
                }
                break;
        }
    }
    return (
        <Box sx={{ pt: 4 }}>
            <Box sx={{ borderRadius: "12px", backgroundColor: "#fff", p: 3, pt: 2 }}>
                <Typography variant="h5" sx={{
                    fontFamily: "Space Grotesk, sans-serif",
                    fontSize: "1.5rem", fontWeight: "bold", mb: 2
                }}>
                    New Design Challenge?
                </Typography>
                <Grid container spacing={2}>
                    {challengeCards.map((card) => (
                        <Grid item xs={12} sm={4} key={card.id}>
                            <Card
                                sx={{
                                    p: 1,
                                    borderRadius: "12px",
                                    borderTop: `2px solid ${card.borderColor}`,
                                    transition: "0.3s",
                                    "&:hover": { borderColor: card.borderColor },
                                    boxShadow: "none",
                                    position: "relative",
                                    cursor: "pointer",
                                }}
                                onClick={() => handleClick(card.id)}
                            >
                                <CardContent>
                                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                        <Box
                                            sx={{
                                                width: 56,
                                                height: 56,
                                                backgroundColor: "#F3F4F6",
                                                borderRadius: "8px",
                                                mb: 1,
                                            }}
                                        />
                                        <Box>
                                            <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1rem", fontWeight: "bold" }}>
                                                {card.title}
                                            </Typography>
                                            <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.75rem", fontWeight: 400 }}>
                                                {card.description}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            bottom: 0,
                                            right: 0,
                                            left: 0,
                                            p: 1,
                                            mt: 2,
                                            backgroundColor: card.disabled ? "#E7E7E7" : card.tagColor,
                                            color: "black",
                                            textAlign: "center",
                                            fontSize: "0.625rem",
                                            fontWeight: "bold",
                                            fontFamily: "Space Grotesk, sans-serif",
                                        }}
                                    >
                                        {card.tag}
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Box>
        </Box>
    );
};

export default DesignChallenge;
