import { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    TextField,
    Button,
    Typography,
    IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { createKnowledgeBase } from "../../api/knowledgeBase";
import { useNavigate } from "react-router-dom";

const KnowledgeBaseForm = (props: any) => {
    const { open, onClose, setSeverity, setMessage, setAlertOpen, setLoading } = props;

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");


    const handleCreateKnowledgeBase = async () => {
        try {
            const response = await createKnowledgeBase({ name, description });
            onClose();
            if (response) {
                setSeverity("success");
                setMessage("Knowledge Base created successfully!");
                setAlertOpen(true);
                navigate(`/knowledge-base/${response._id}`);
            }
        } catch (error) {
            console.log(error)
            setSeverity("error");
            setMessage((error as any).response?.data?.message || "Something went wrong!");
            setAlertOpen(true);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth sx={{}}>
            <DialogTitle sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 600, display: "flex", justifyContent: "space-between" }}>
                Create Knowledge Base
                <IconButton onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 400, mb: 1 }}>
                    Knowledge Base Name <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                    fullWidth
                    size="small"
                    placeholder="Enter connection name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    sx={{
                        mb: 2, background: "#F8F9FA", borderRadius: "8px",
                        "& .MuiOutlinedInput-root": {
                            borderRadius: "20px",
                            fontFamily: "Space Grotesk, sans-serif", fontWeight: 400,
                        },
                        "& .MuiOutlinedInput-input": {
                            borderRadius: "20px",
                            fontFamily: "Space Grotesk, sans-serif", fontWeight: 400,
                        },
                    }}
                />
                <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 400, mb: 1 }}>
                    Description <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                    fullWidth
                    multiline
                    rows={4}
                    placeholder="Enter here"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    sx={{
                        mb: 1, background: "#F8F9FA", borderRadius: "8px",
                        "& .MuiOutlinedInput-root": {
                            borderRadius: "20px", // Applies to the entire TextField
                        },
                        "& .MuiOutlinedInput-input": {
                            borderRadius: "20px", // Ensures input field inside also follows
                        },
                    }}
                />
                <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 400, fontSize: "0.75rem", color: "#000", mb: 2 }}>
                    200 Words Limit
                </Typography>
                <Button
                    fullWidth
                    variant="contained"
                    sx={{
                        background: "#5DCCBF",
                        color: "black",
                        borderRadius: "25px",
                        textTransform: "none",
                        padding: "10px",
                        boxShadow: "none",
                        fontFamily: "Space Grotesk, sans-serif",
                        "&:hover": { background: "#75bdb0" },
                    }}
                    onClick={handleCreateKnowledgeBase}
                >
                    Create
                </Button>
            </DialogContent>
        </Dialog>
    );
};

export default KnowledgeBaseForm;
