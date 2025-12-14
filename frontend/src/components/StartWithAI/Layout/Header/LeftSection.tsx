import { Box, Button } from "@mui/material";
import { ArrowDropDown } from "@mui/icons-material";
import Logo2 from '../../../../assets/logo2.svg';

const LeftSection = () => {
    return (
        <Box sx={{ position: "absolute", top: 10, background: "#FFF", left: 0, zIndex: 1 }}>
            <span style={{ display: "flex", alignItems: "center", gap: "12px", background: "#FFF", padding: "10px 10px", borderRadius: "6px" }}>
                <img src={Logo2} alt='logo' />
                <button style={{ display: "flex", alignItems: "center", color: "#606060", border: "none", background: "none" }}>
                    Untitled <ArrowDropDown />
                </button>
                <Button
                    variant="contained"
                    sx={{
                        backgroundColor: "#122620",
                        textTransform: "none",
                        fontWeight: 500,
                        borderRadius: "8px",
                        "&:hover": { backgroundColor: "#0f1d17" },
                    }}
                >
                    Upgrade
                </Button>
            </span>
        </Box>
    )
}

export default LeftSection