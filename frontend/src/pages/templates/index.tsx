import { Box, Button, Typography, Switch, TextField, Divider, Grid } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import MyProjectImage from "../../assets/myprojects.svg";
import TemplateCard from "../../components/Templates/TemplateCard";

export default function Templates() {
    const templates = [
        {
            "id": 1,
            "title": "Cross-sell Engine",
            "description": "Helps teams identify and visualize ideas to cross-sell products and services within their current product journey.",
            "status": "Pro",
            "availability": "Locked",
            "author": "Scopeout",
            "usage_count": null,
            "button_text": "Use it",
            "button_enabled": true
        },
        {
            "id": 2,
            "title": "Cross-sell Engine",
            "description": "Helps teams identify and visualize ideas to cross-sell products and services within their current product journey.",
            "status": "Available",
            "availability": "Unlocked",
            "author": "Jackson Ray",
            "usage_count": 231,
            "button_text": null,
            "button_enabled": false
        },
        {
            "id": 3,
            "title": "Cross-sell Engine",
            "description": "Helps teams identify and visualize ideas to cross-sell products and services within their current product journey.",
            "status": "Available",
            "availability": "Unlocked",
            "author": "Jackson Ray",
            "usage_count": 231,
            "button_text": null,
            "button_enabled": false
        },
        {
            "id": 4,
            "title": "Cross-sell Engine",
            "description": "Helps teams identify and visualize ideas to cross-sell products and services within their current product journey.",
            "status": "Available",
            "availability": "Unlocked",
            "author": "Jackson Ray",
            "usage_count": 231,
            "button_text": null,
            "button_enabled": false
        },
        {
            "id": 5,
            "title": "Cross-sell Engine",
            "description": "Helps teams identify and visualize ideas to cross-sell products and services within their current product journey.",
            "status": "Coming Soon",
            "availability": "Locked",
            "author": "Jackson Ray",
            "usage_count": 231,
            "button_text": null,
            "button_enabled": false
        },
        {
            "id": 6,
            "title": "Cross-sell Engine",
            "description": "Helps teams identify and visualize ideas to cross-sell products and services within their current product journey.",
            "status": "Pro",
            "availability": "Locked",
            "author": "Jackson Ray",
            "usage_count": 231,
            "button_text": null,
            "button_enabled": false
        },
        {
            "id": 7,
            "title": "Cross-sell Engine",
            "description": "Helps teams identify and visualize ideas to cross-sell products and services within their current product journey.",
            "status": "Pro",
            "availability": "Locked",
            "author": "Jackson Ray",
            "usage_count": 231,
            "button_text": null,
            "button_enabled": false
        },
        {
            "id": 8,
            "title": "Cross-sell Engine",
            "description": "Helps teams identify and visualize ideas to cross-sell products and services within their current product journey.",
            "status": "Pro",
            "availability": "Locked",
            "author": "Jackson Ray",
            "usage_count": 231,
            "button_text": null,
            "button_enabled": false
        }
    ]

    return (
        <Box>
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ background: "#FFFFFF", p: 2, textAlign: "center", ml: "-27px", mr: "-35px", pl: 4 }}>
                <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", fontWeight: "bold" }}>
                    Get started with templates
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
                        sx={{ ml: 2, bgcolor: "#6048FF", textTransform: "none", borderRadius: "20px" }}
                    >
                        Create
                    </Button>
                </Box>
            </Box>
            <Box sx={{ textAlign: "center", pt: 0 }}>
                {/* Tabs */}
                <Box display="flex" gap={2} justifyContent="space-between" mb={2} mt={2}>
                    <Box display="flex" gap={2} justifyContent="flex-start">
                        <Button variant="contained" sx={{ bgcolor: "#E0E0E0", color: "black", borderRadius: "20px", boxShadow: "none" }}>
                            All
                        </Button>
                        <Button variant="text" sx={{ textTransform: "none", color: "black" }}>
                            By You
                        </Button>
                        <Button variant="text" sx={{ textTransform: "none", color: "black" }}>
                            By Community
                        </Button>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 400 }}>
                            Show Available
                        </Typography>
                        <Switch />
                    </Box>
                </Box>
                <Divider />
                {/* Coming Soon Section */}
                {templates.length > 0 ? <Grid container spacing={2} mt={2}>
                    {templates.map((template) => (
                        <Grid item key={template.id} xs={12} sm={6} md={3}>
                            <TemplateCard template={template} />
                        </Grid>
                    ))}
                </Grid> : <Box mt={10} >
                    <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "2.25rem", fontWeight: 500 }}>
                        Coming Soon
                    </Typography>
                    <Box component="img" src={MyProjectImage} alt="Coming Soon" width={150} mt={2} />
                    <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.125rem", width: "350px", margin: "auto", mt: 8 }} textAlign={"center"}>
                        Use pre-built templates or create your own to sell in the community
                    </Typography>
                </Box>}
            </Box>
        </Box>
    );
}
