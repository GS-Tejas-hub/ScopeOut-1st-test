import { Box, Divider, Tab, Tabs, Typography } from "@mui/material"
import { useState } from "react";
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import PopularDataSource from "./PopularDataSource";
import Analytics from "./Analytics";
import Database from "./Database";
import Marketing from "./Marketing";
import SalesCRM from "./SalesCRM";
import FileAndStorage from "./File&Storage";
import APIandCustom from "./API&Custom";
import Active from "./Active";

const categories = [
	"Active",
	"Popular",
	"Analytics",
	"Databases",
	"Marketing",
	"Sales CRM",
	"Files & Storage",
	"API & Custom",
];

const DataSourcce = () => {
	const [activeTab, setActiveTab] = useState(0);

	return (
		<Box sx={{ p: 2, borderRadius: 4, backgroundColor: "#FFF", boxShadow: "none", mt: 3 }}>
			<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
				<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1rem", fontWeight: 500 }}>
					Data Sources
				</Typography>
				<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.625rem", fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center" }}>
					<FiberManualRecordIcon sx={{ color: "#51BAAE", fontSize: "0.625rem", mr: 0.5 }} />0 Connected
				</Typography>
			</Box>

			<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", fontWeight: 500, textAlign: "left", color: "#797979" }}>
				Select a data source to connect it to your projects.
			</Typography>

			<Divider sx={{ mt: 2, mb: 2 }} />
			{/* Tabs */}
			<Tabs
				value={activeTab}
				onChange={(_, newValue) => setActiveTab(newValue)}
				variant="scrollable"
				scrollButtons="auto"
				sx={{
					mb: 2,
					"& .MuiTabs-indicator": { display: "none" },
					"& .MuiTab-root": { textTransform: "none", fontFamily: "Inter, sans-serif", fontWeight: 500, minHeight: "40px" },
				}}
			>
				{categories.map((category, index) => (
					<Tab
						key={index}
						label={category}
						sx={{
							borderRadius: "50px",
							py: 0,
							px: 2,
							height: '20px',
							transition: "all 0.3s ease",
							backgroundColor: index === activeTab ? "#6048FF" : "transparent",
							color: index === activeTab ? "#FFF !important" : "#57575",
							"&:hover": { backgroundColor: index === activeTab ? "#6048FF" : "#f0f0f0" },
						}}
					/>
				))}
			</Tabs>

			{/* No Active Data Sources */}
			{activeTab === 0 && (
				<Active />
			)}
			{activeTab === 1 && (
				<PopularDataSource />
			)}
			{activeTab === 2 && (
				<Analytics />
			)}
			{activeTab === 3 && (
				<Database />
			)}
			{activeTab === 4 && (
				<Marketing />
			)}
			{activeTab === 5 && (
				<SalesCRM />
			)}
			{activeTab === 6 && (
				<FileAndStorage />
			)}
			{activeTab === 7 && (
				<APIandCustom />
			)}
		</Box>
	)
}

export default DataSourcce