import { Avatar, Box, Grid, Typography } from "@mui/material"
import API from '../../../../assets/popular_data_source/api.svg';
import graphQl from '../../../../assets/popular_data_source/graphql.svg';
import RestAPIConfiguration from "./RestAPIConfiguration";
import { useState } from "react";


const connections = [
	{ name: "REST API", description: "Product analytics for user engagement", icon: API },
	{ name: "GraphQL", description: "Business intelligence and data visualization", icon: graphQl },
];
const APIandCustom = () => {
	const [restApiOpen, setRestApiOpen] = useState(false);
	const [graphQlOpen, setGraphQLOpen] = useState(false);

	const handleConnection = (name: string) => {
		switch (name) {
			case "REST API": setRestApiOpen(true);
				break;
			case "GraphQL": setGraphQLOpen(!graphQlOpen);
				break;
			default:
				setRestApiOpen(false);
				setGraphQLOpen(false)
				break;
		}
	}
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
						<Box sx={{ display: "flex", alignItems: "center", gap: 1, cursor: "pointer" }} onClick={() => handleConnection(item.name)}>
							<Avatar src={item.icon} sx={{ width: 60, height: 60, bgcolor: "#F5F5F5", "& img": { objectFit: "none" } }} />
							<Box>
								<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 400, textAlign: "left" }}>{item.name}</Typography>
								<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", color: "#757575", textAlign: "left" }}>{item.description}</Typography>
							</Box>
						</Box>
					</Grid>
				))}
			</Grid>
			<RestAPIConfiguration open={restApiOpen} onClose={() => setRestApiOpen(!restApiOpen)} />
		</Box>
	)
}

export default APIandCustom