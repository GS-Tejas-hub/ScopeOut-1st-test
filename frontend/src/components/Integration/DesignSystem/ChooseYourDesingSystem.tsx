import { Avatar, Box, Chip, Paper, Typography } from '@mui/material';
import { useState } from 'react';
import Material from '../../../assets/design_system/material.svg'
import AntDesign from '../../../assets/design_system/ant-design.svg'
import Chakra from '../../../assets/design_system/chakra.svg'
import Custom from '../../../assets/design_system/custom.svg'
import CustomDesign from './CustomDesign';

const designSystems = [
	{
		name: "Material Design",
		description: "Google’s material design system",
		icon: Material,
	},
	{
		name: "Ant Design",
		description: "Official Ant design system",
		icon: AntDesign,
	},
	{
		name: "Chakra UI",
		description: "React comp. for quality web apps",
		icon: Chakra,
	},
	{
		name: "Custom",
		description: "Connect your own design system",
		icon: Custom,
	},
];

const ChooseYourDesingSystem = () => {
	const [selected, setSelected] = useState("Material Design");

	return (
		<Box sx={{ width: "100%" }}>
			<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1rem", fontWeight: 500, color: "#000000", textAlign: "left", mt: 2 }}>
				Choose Your Design System
			</Typography>

			<Box sx={{ display: "flex", gap: 2, pt: 3, pb: 3 }}>
				{designSystems.map((system) => (
					<Paper
						key={system.name}
						onClick={() => setSelected(system.name)}
						elevation={selected === system.name ? 3 : 1}
						sx={{
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							justifyContent: "center",
							gap: 1,
							p: 2,
							width: "230px",
							boxShadow: "none",
							height: "60px",
							borderRadius: "12px",
							cursor: "pointer",
							background: selected === system.name ? "rgba(73, 184, 171, 0.09)" : "transparent",
							border: selected === system.name ? "2px solid #2D6350" : "1px solid #E0E0E0",
							position: "relative",
						}}
					>
						{system.name === "Material Design" && (
							<Chip
								label="Default"
								sx={{
									position: "absolute",
									top: -15,
									left: 10,
									backgroundColor: "#2D6350",
									color: "#fff",
									fontSize: "0.75rem",
									fontWeight: 600,
								}}
							/>
						)}
						<Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
							<Avatar src={system.icon} sx={{ width: 40, height: 40 }} />
							<Box sx={{ textAlign: "left", ml: 0.5 }}>
								<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 500, }}>{system.name}</Typography>
								<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.625rem", fontWeight: 500, color: "#9E9E9E" }}>
									{system.description}
								</Typography>
							</Box>
						</Box>
					</Paper>
				))}
			</Box>
			{selected === 'Custom' && <CustomDesign />}
		</Box>
	)
}

export default ChooseYourDesingSystem