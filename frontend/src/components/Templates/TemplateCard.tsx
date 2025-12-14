import { Box, Button, Card, CardActions, Chip, Typography } from "@mui/material";
import LockOpenIcon from '@mui/icons-material/LockOpen';

export default function TemplateCard(props: any) {
    const { template } = props;
    return (
        <Card sx={{ maxWidth: 345, p: 2, boxShadow: "none", borderRadius: 4, border: "1px solid #EDEFF0" }}>
            <Box sx={{ textAlign: "left" }}>
                <Chip
                    label={template.status === "Pro" || template.status === "Coming Soon" ? <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", display: "flex", alignItems: "center", }}>{template.status}<LockOpenIcon sx={{ fontSize: "0.75rem", ml: 0.5 }} /></Typography> : <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem" }}>{template.status}</Typography>}
                    color={template.status === "Pro" ? "default" : "success"}
                    size="small"
                    sx={{
                        mb: 1,
                        textAlign: "left",
                        backgroundColor: template.status === "Pro" ? "#191919" : template.status === "Available" ? "rgba(93, 204, 191, 0.18)" : "#C7CACD",  // Custom background color
                        color: template.status === "Pro" ? "#ffffff" : template.status === "Available" ? "#2B776E" : "#191919", // Text color for contrast
                        borderRadius: "10px", // Optional rounded corners
                        padding: "2px 6px", // Adjust padding
                    }}
                />
                <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 500 }}>
                    {template.title}
                </Typography>
                <Typography sx={{ mt: 1, fontFamily: "Inter, sans-serif", fontSize: "0.875rem", color: "#575757" }}>
                    {template.description}
                </Typography>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 2 }}>
                    <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.675rem", color: "#575757" }}>
                        By {template.author}
                    </Typography>
                    <CardActions>
                        {template.button_enabled ? (
                            <Button variant="contained" color="primary" size="small" sx={{ background: "#5DCCBF", boxShadow: "none", borderRadius: 20, width: "70px", textTransform: "none", color: "#000" }}>
                                {template.button_text}
                            </Button>
                        ) : (
                            <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.675rem", color: "#575757" }}>
                                {template.usage_count} Used it
                            </Typography>
                        )}
                    </CardActions>
                </Box>
            </Box>
        </Card>
    );
};
