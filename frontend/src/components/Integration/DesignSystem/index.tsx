import { Box, Divider, Typography } from "@mui/material"
import CurrentUsing from "./CurrentUsing"
import ChooseYourDesingSystem from "./ChooseYourDesingSystem"


const DesignSystem = () => {
    return (
        <Box sx={{ p: 2, borderRadius: 4, backgroundColor: "#FFF", boxShadow: "none", mt: 3 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1rem", fontWeight: 500 }}>
                    Design System
                </Typography>
            </Box>

            <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", fontWeight: 500, textAlign: "left", color: "#797979" }}>
                Select a design system to improve the quality of design outputs
            </Typography>

            <Divider sx={{ mt: 2, mb: 2 }} />
            <CurrentUsing />
            <ChooseYourDesingSystem />
        </Box>
    )
}

export default DesignSystem