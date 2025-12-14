import { Avatar, Box, Grid, Typography } from "@mui/material"
import Mongo from '../../../../assets/popular_data_source/mongo.svg';
import Postgres from '../../../../assets/popular_data_source/postgresql.svg';
import MySql from '../../../../assets/popular_data_source/mysql.svg';


const connections = [
    { name: "My SQL", description: "Business intelligence and data visualization", icon: MySql },
    { name: "Postgre SQL", description: "Business intelligence and data visualization", icon: Postgres },
    { name: "Mongo DB", description: "Business intelligence and data visualization", icon: Mongo }

];

const Database = () => {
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

export default Database