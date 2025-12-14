import { Avatar, Box, Grid, Typography } from "@mui/material"
import GoogleAnalytics from '../../../../assets/popular_data_source/googleAnalytics.svg';
import MixPanel from '../../../../assets/popular_data_source/Mixpanel.svg';
import Tablaue from '../../../../assets/popular_data_source/tablaue.svg';
import PowerBI from '../../../../assets/popular_data_source/power-bi.svg';


const connections = [
    { name: "Google Analytics", description: "Track website traffic and user behaviour", icon: GoogleAnalytics },
    { name: "Mixpanel", description: "Product analytics for user engagement", icon: MixPanel },
    { name: "Tableau", description: "Heat maps, recording & user feedback", icon: Tablaue },
    { name: "Power BI", description: "Business intelligence and data visualization", icon: PowerBI },
];

const Analytics = () => {
    return (
        <Box sx={{ padding: "20px", fontFamily: "Inter, sans-serif" }}>
            {/* Header */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", fontWeight: 500, textTransform: "capitalize" }}>
                    Search results
                </Typography>
            </Box>

            {/* Connection Grid */}
            <Grid container spacing={3}>
                {connections.map((item, index) => (
                    <Grid item xs={12} sm={6} md={3} key={index}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, cursor: "pointer" }}>
                            <Avatar src={item.icon} sx={{ width: 60, height: 60, bgcolor: "#F5F5F5", "& img": { objectFit: "none" } }} />
                            <Box>
                                <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 400, textAlign: "left" }}>{item.name}</Typography>
                                <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", color: "#757575", textAlign: "left" }}>{item.description}</Typography>
                            </Box>
                        </Box>
                    </Grid>
                ))}
            </Grid>
        </Box>
    )
}

export default Analytics