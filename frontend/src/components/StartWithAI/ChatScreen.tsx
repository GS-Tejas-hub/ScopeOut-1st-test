import { useEffect, useRef, useState } from "react";
import { Box, Typography, TextField, Button, IconButton, CircularProgress, Menu, MenuItem } from "@mui/material";
import { Send, FileCopy, Close, CheckCircle, AttachFile, KeyboardArrowDown, Apps } from "@mui/icons-material";
import Logo2 from '../../assets/logo2.svg';
import VoiceAI from '../../assets/Voice_AI.svg'
import IconMagic from '../../assets/iconmonstr-magic.svg'
import { useCanvasStore } from "../../store";

const ChatScreen = () => {
    const { setShowCanvas } = useCanvasStore();

    const [prompt, setPrompt] = useState("");
    const [attachedFiles, setAttachedFiles] = useState<any>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [showUploadSuccess, setShowUploadSuccess] = useState(false);
    const [suggestedPrompt, setSuggestedPrompt] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    const handleClick = (event: any) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleFileAttach = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileSelect = (event: any) => {
        const files = Array.from(event.target.files);
        setAttachedFiles(files);
        setShowUploadSuccess(true);
    };

    const handleRemoveFile = (index: any) => {
        setAttachedFiles(attachedFiles.filter((_: any, i: any) => i !== index));
    };

    const handleSubmit = () => {
        setIsGenerating(true);
        setTimeout(() => {
            setShowCanvas(true)
            setIsGenerating(false)
        }, 2000); // Simulated API call
    };

    useEffect(() => {
        setSuggestedPrompt([
            'Suggest accessebility improvements', 'Enhance product discoverability', 'Flag dark patterns', 'Model social behaviour', 'Wireframe', 'Design Insurance purchase app', 'Generate user journey'
        ])
    }, [])

    return (
        <Box sx={{ position: "fixed", inset: 0, bgcolor: "white", zIndex: 50 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: "12px", background: "#FFF", padding: "10px 10px", borderRadius: "6px", borderBottom: "1px solid #E9E8E8" }}>
                <img src={Logo2} alt='logo' />
                <Box sx={{ fontFamily: "Space Grotesk, sans-serif", backgroundColor: '#F4D03F', color: 'black', fontSize: '12px', padding: '2px 6px', borderRadius: '6px', }}>
                    Free
                </Box>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", height: "100%" }}>
                <Box sx={{ maxWidth: "900px", mx: "auto", px: 4, py: 6 }}>
                    <Box sx={{ textAlign: "center", mb: 4 }}>
                        <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "2rem", fontWeight: 500 }}>
                            What’s the next big challenge in your product?
                        </Typography>
                        <Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem", fontWeight: 400, color: "#575757" }}>
                            Tell Scopeout AI and let’s crack it together!
                        </Typography>
                    </Box>

                    {/* Input Area */}
                    <Box sx={{ position: "relative", mb: 4, width: "450px", margin: "auto", borderRadius: "20px" }}>
                        <TextField
                            fullWidth
                            multiline
                            minRows={4}
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="How can I help you today?"
                            sx={{
                                bgcolor: "#f9fafb",
                                borderRadius: 5,
                                p: 2,
                                position: "relative",
                                "& .MuiOutlinedInput-root": {
                                    border: "1px solid transparent",
                                    backgroundClip: "padding-box",
                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "transparent",
                                    },
                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "transparent",
                                    },
                                },
                                "& .MuiOutlinedInput-notchedOutline": {
                                    border: "none",
                                },
                                "&::before": {
                                    content: '""',
                                    position: "absolute",
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    borderRadius: 5,
                                    padding: "1px",
                                    background: "linear-gradient(90deg, #5DC7C2, #6047FF)",
                                    WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                                    WebkitMaskComposite: "xor",
                                    pointerEvents: "none",
                                },
                            }}
                        />
                        <Box sx={{ position: "absolute", bottom: 16, left: 16, background: "#FFF", borderRadius: "20px", p: 0.8, pl: 1.5, pr: 1.5, cursor: "pointer" }} onClick={handleFileAttach}>
                            <Typography sx={{ fontFamily: "Inter, sans-serif", background: "#FFF", fontSize: "0.75rem", display: "flex", alignItems: "center" }}> <AttachFile sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", }} />Attach</Typography>
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                hidden
                                onChange={handleFileSelect}
                                accept="image/*,.pdf,.doc,.docx"
                            />
                        </Box>
                        <Box sx={{ position: "absolute", bottom: 16, left: 100, }} >
                            <Button
                                onClick={handleClick}
                                variant="contained"
                                size="small"
                                sx={{
                                    backgroundColor: "#FFF",
                                    color: "#000",
                                    textTransform: "none",
                                    borderRadius: "20px",
                                    fontSize: "0.75rem",
                                    fontWeight: 500,
                                    boxShadow: "none",
                                    "&:hover": {
                                        backgroundColor: "#f3f4f6",
                                        boxShadow: "none",
                                    },
                                }}
                                startIcon={<Apps sx={{ color: "#000", fontSize: "0.75rem", }} />}
                                endIcon={<KeyboardArrowDown sx={{ color: "#000", fontSize: "0.75rem", }} />}
                            >
                                Connect apps
                            </Button>

                            {/* Dropdown Menu */}
                            <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                                <MenuItem onClick={handleClose}>App 1</MenuItem>
                                <MenuItem onClick={handleClose}>App 2</MenuItem>
                                <MenuItem onClick={handleClose}>App 3</MenuItem>
                            </Menu>
                        </Box>
                        <Box sx={{ position: "absolute", bottom: 16, right: 0, display: "flex", gap: 1 }}>
                            <IconButton onClick={handleSubmit} disabled={isGenerating} sx={{ height: "30px", color: isGenerating ? "gray" : "blue" }}>
                                {prompt.trim() ? <Send /> : <img src={VoiceAI} alt="voice" height={27} width={27} />}
                            </IconButton>
                        </Box>
                    </Box>

                    {/* Attached Files */}
                    {attachedFiles.length > 0 && (
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 4 }}>
                            {attachedFiles.map((file: any, index: number) => (
                                <Box
                                    key={index}
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        bgcolor: "#f3f4f6",
                                        px: 2,
                                        py: 1,
                                        borderRadius: 2,
                                    }}
                                >
                                    <FileCopy sx={{ fontSize: 16, color: "gray" }} />
                                    <Typography variant="body2">{file.name}</Typography>
                                    <IconButton onClick={() => handleRemoveFile(index)} sx={{ color: "gray", p: 0.5 }}>
                                        <Close sx={{ fontSize: 14 }} />
                                    </IconButton>
                                </Box>
                            ))}
                        </Box>
                    )}

                    {/* Upload Success Message */}
                    {showUploadSuccess && (
                        <Box
                            sx={{
                                position: "fixed",
                                bottom: 16,
                                left: "50%",
                                transform: "translateX(-50%)",
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                bgcolor: "#d1fae5",
                                color: "#065f46",
                                px: 3,
                                py: 1,
                                borderRadius: 2,
                                boxShadow: 3,
                            }}
                        >
                            <CheckCircle />
                            <Typography variant="body2">{attachedFiles.length} files attached successfully</Typography>
                            <IconButton onClick={() => setShowUploadSuccess(false)} sx={{ color: "#065f46", p: 0.5 }}>
                                <Close sx={{ fontSize: 18 }} />
                            </IconButton>
                        </Box>
                    )}

                    {/* Suggested Prompts */}
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, justifyContent: "center", mt: 2, }}>
                        {suggestedPrompt.map((suggestedPrompt, index) => (
                            <Button
                                key={index}
                                onClick={() => setPrompt(suggestedPrompt)}
                                disabled={isGenerating}
                                variant="outlined"
                                startIcon={<img src={IconMagic} alt='icon-magic' />}
                                sx={{
                                    borderRadius: "20px",
                                    textTransform: "none",
                                    border: "1px solid #e5e7eb",
                                    color: "#000",
                                    fontSize: "14px",
                                    fontWeight: 500,
                                    padding: "6px 12px",
                                    backgroundColor: "#fff",
                                    "&:hover": {
                                        backgroundColor: "#f9fafb",
                                        borderColor: "#d1d5db",
                                    },
                                }}
                            >
                                {suggestedPrompt}
                            </Button>
                        ))}
                    </Box>

                    {/* Loading Indicator */}
                    {isGenerating && (
                        <Box sx={{ mt: 4, textAlign: "center" }}>
                            <CircularProgress color="primary" />
                            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
                                Generating your solution...
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Box>
        </Box >
    );
};

export default ChatScreen;