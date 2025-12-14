import { Box, Avatar, Typography, IconButton } from "@mui/material";
import { useUser } from "../../../context/UserContext";

interface Props {
  onClose: () => void;
}

const AssistantHeader = ({ onClose }: Props) => {
  const { setIsChatFullScreen } = useUser()
  return (
    <Box
      sx={{
        p: 2,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        mx: 1,
        borderBottom: "1px solid #E0E0E0",
        backgroundColor: "#fff"
      }}
    >
      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
        <Avatar
          src="/logo.svg"
          alt="logo"
          sx={{ height: 20, width: "auto", bgcolor: "transparent" }}
        />
        <Typography variant="h6" sx={{
          fontWeight: 600,
          fontSize: "16px",
          fontFamily: "Space Grotesk, sans-serif",
        }}>
          Scopeout Assistant
        </Typography>
      </Box>
      <Box sx={{ display: "flex", gap: 1 }}>
        <IconButton
          onClick={() => setIsChatFullScreen(true)}
          size="small"
          sx={{
            color: '#666',
            '&:hover': {
              backgroundColor: '#f5f5f5'
            }
          }}
        >
          <Avatar
            src="/colapsIcon.svg"
            alt="collapse icon"
            sx={{ height: 20, width: "auto", bgcolor: "transparent" }}
          />
        </IconButton>
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            color: '#666',
            '&:hover': {
              backgroundColor: '#f5f5f5'
            }
          }}
        >
          <Avatar
            src="/closeIcon.svg"
            alt="close icon"
            sx={{ height: 20, width: "auto", bgcolor: "transparent" }}
          />
        </IconButton>
      </Box>
    </Box>
  );
};

export default AssistantHeader;
