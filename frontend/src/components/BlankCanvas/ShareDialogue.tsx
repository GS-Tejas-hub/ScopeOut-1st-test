import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  IconButton,
  Typography,
  Box,
  Avatar,
  Chip,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
} from "@mui/material";
import {
  Close as CloseIcon,
  Link as LinkIcon,
  Send as SendIcon,
  ExpandMore as ExpandMoreIcon,
  Folder as FolderIcon,
  Person as PersonIcon,
  FolderOutlined,
} from "@mui/icons-material";
import { useUser } from "../../context/UserContext";
import { EarthIcon } from "lucide-react";

export default function FileShareDialog() {
  const { isFileSharing, setIsFileSharing } = useUser();
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState("Can Edit");

  const handleClose = () => {
    setIsFileSharing(false);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText("https://example.com/share-link");
  };

  return (
    <Dialog
      open={isFileSharing}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          minHeight: 300,
          maxWidth: 450,
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" fontWeight={500}>
            Share this file
          </Typography>
          <Box display="flex" alignItems="center" gap={1}>
            <Button
              startIcon={<LinkIcon />}
              variant="text"
              onClick={handleCopyLink}
              sx={{
                color: "#286e16ff",
                textTransform: "none",
                fontSize: "14px",
                backgroundColor: "#3c7a2d11",
                borderRadius: 2,
              }}
            >
              Copy link
            </Button>
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        {/* Email Input Section */}
        <Box mb={3}>
          <TextField
            fullWidth
            placeholder="Email, comma separated"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Button
                    variant="text"
                    endIcon={<SendIcon />}
                    sx={{
                      textTransform: "none",
                      color: "#286e16ff",
                      minWidth: "auto",
                      fontSize: "14px",
                    }}
                  >
                    Invite
                  </Button>
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 4,
              },
            }}
          />
        </Box>

        {/* Who has access section */}
        <Typography variant="subtitle2" color="text.secondary" >
          Who has access
        </Typography>

        {/* Anyone access */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          sx={{ borderBottom: "1px solid #00000055", paddingBottom: 2 }}
          mb={2}
        >
          <Box display="flex" alignItems="center">
            {/* <Avatar sx={{ width: 32, height: 32 }}> */}
            <EarthIcon
              fontSize="small"
              size={16}
              style={{ color: "black", marginRight: "3px" }}
            />
            {/* </Avatar> */}
            <Typography variant="body2">Anyone</Typography>
          </Box>
          <FormControl size="small" variant="standard">
            <Select
              value={permission}
              onChange={(e) => setPermission(e.target.value)}
              IconComponent={ExpandMoreIcon}
              disableUnderline
              sx={{
                minWidth: 100,
                "& .MuiSelect-select": {
                  py: 0.5,
                  fontSize: "14px",
                },
              }}
            >
              <MenuItem value="Can Edit">Can Edit</MenuItem>
              <MenuItem value="Can View">Can View</MenuItem>
              <MenuItem value="Can Comment">Can Comment</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Project folder */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Box display="flex" alignItems="center" gap="2px" >
            {/* <Avatar sx={{ width: 32, height: 32, bgcolor: "#424242" }}> */}
              <FolderOutlined fontSize="small" sx={{height: 22, width: "auto"}} />
            {/* </Avatar> */}
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="body2" sx={{color: "black", fontWeight: "medium", fontSize: "16px"}}>Scopeout.io' Projects</Typography>
              <Chip
                label="17"
                size="small"
                sx={{
                  height: 20,
                  fontSize: "12px",
                  bgcolor: "green",
                  color: "white",
                }}
              />
            </Box>
          </Box>
          <IconButton size="small">
            <ExpandMoreIcon />
          </IconButton>
        </Box>

        {/* Team members */}
        <Box display="flex" justifyContent="space-between" alignItems="center" sx={{border: "2px solid #0000002f", padding: 1, borderRadius: 2, backgroundColor: "#d2c9c91e"}}>
          <Box display="flex" alignItems="center" gap={2}>
            <Box display="flex">
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: "#ff5722",
                  fontSize: "12px",
                }}
              >
                R
              </Avatar>
            </Box>
            <Typography variant="body2">
              Raumak Sachdeva, Pranjal Choudarj & 5 Others
            </Typography>
          </Box>
          <IconButton size="small">
            <ExpandMoreIcon />
          </IconButton>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
