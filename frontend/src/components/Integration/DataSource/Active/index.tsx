import { Avatar, Box, Button, Chip, Typography } from "@mui/material"
import { useEffect, useState } from "react"
import API from '../../../../assets/popular_data_source/api.svg';
import { AccessTime, Sync, TaskAlt } from "@mui/icons-material";


const Active = () => {
	const [activeData, setActiveData] = useState([
		{
			id: 1,
			name: "REST API",
			description: "Product analytics for user engagement",
			icon: API,
			isHealthy: true,
			rowProcessed: '1.2M',
			dataSize: '2.5GB',
			avgSyncTime: '45 sec',
			refresher: 'Hourly',
			lastSynced: ' 4 Hours ago'
		}
	]);

	useEffect(() => {
		setActiveData([{
			id: 1,
			name: "REST API",
			description: "Product analytics for user engagement",
			icon: API,
			isHealthy: true,
			rowProcessed: '1.2M',
			dataSize: '2.5GB',
			avgSyncTime: '45 sec',
			refresher: 'Hourly',
			lastSynced: ' 4 Hours ago'
		}])
	}, [])
	return (
		<Box>
			{activeData.length <= 0 ? <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.125rem", fontWeight: 500, color: "#9DA1A4" }}>
				No active data sources found
			</Typography> :
				<Box>
					<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
						<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", fontWeight: 500, textTransform: "capitalize" }}>
							Search results
						</Typography>
					</Box>
					<Box
						sx={{
							border: "1px solid #E0E0E0",
							borderRadius: "12px",
							p: 2,
							backgroundColor: "#fff",
						}}
					>
						<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
							<Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
								<Avatar src={API} sx={{ width: 60, height: 60, bgcolor: "#F5F5F5", "& img": { objectFit: "none" } }} />
								<Box>
									<Typography
										sx={{
											fontFamily: "Space Grotesk, sans-serif",
											fontSize: "0.875rem",
											fontWeight: 400,
										}}
									>
										Rest API
									</Typography>
									<Chip
										label="Healthy"
										sx={{
											backgroundColor: "#E5F8F5",
											color: "#00875A",
											fontSize: "0.75rem",
											fontWeight: 500,
											height: "22px",
											mt: 1,
										}}
										icon={<TaskAlt sx={{ fontSize: "0.875rem", color: "#00875A" }} />}
									/>
								</Box>
							</Box>
							<Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
								<Box>
									<Typography
										sx={{
											fontSize: "0.75rem",
											color: "#757575",
											display: "flex",
											alignItems: "center",
										}}
									>
										<AccessTime sx={{ fontSize: "1rem", mr: 0.5 }} />
										Refreshes: Hourly
									</Typography>
									<Typography
										sx={{
											fontSize: "0.75rem",
											color: "#757575",
											display: "flex",
											alignItems: "center",
											mt: 1
										}}
									>
										<Sync sx={{ fontSize: "1rem", mr: 0.5 }} />
										Last Synced: <span style={{ color: "#007AFF", marginLeft: "4px" }}>4 Hours ago</span>
									</Typography>
								</Box>
							</Box>
						</Box>
						<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "end", ml: 10, textAlign: "left", mt: 2 }}>
							<Box>
								<Typography sx={{ fontFamily: "Inter, serif", fontSize: "0.875rem", color: "#9E9E9E" }}>
									Rows Processed
								</Typography>
								<Typography sx={{ fontFamily: "Inter, serif", fontWeight: 500, fontSize: "1.125rem" }}>1.2M</Typography>
							</Box>

							<Box>
								<Typography sx={{ fontFamily: "Inter, serif", fontSize: "0.875rem", color: "#9E9E9E" }}>
									Data size
								</Typography>
								<Typography sx={{ fontFamily: "Inter, serif", fontWeight: 500, fontSize: "1.125rem" }}>2.5 GB</Typography>
							</Box>

							<Box>
								<Typography sx={{ fontFamily: "Inter, serif", fontSize: "0.875rem", color: "#9E9E9E" }}>
									Avg Sync time
								</Typography>
								<Typography sx={{ fontFamily: "Inter, serif", fontWeight: 500, fontSize: "1.125rem" }}>45S</Typography>
							</Box>
							<Button variant="text" sx={{ color: "#D32F2F", fontWeight: 500, textTransform: "none", mb: -1 }}>
								Delete
							</Button>
						</Box>
					</Box>
				</Box>}
		</Box>
	)
}

export default Active