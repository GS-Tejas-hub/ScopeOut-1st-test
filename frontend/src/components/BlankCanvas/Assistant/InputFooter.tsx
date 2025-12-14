import { Box, IconButton, InputBase, Avatar, Select, MenuItem, FormControl, Switch, FormControlLabel, Tooltip } from "@mui/material";
import { Add, Send, Psychology } from "@mui/icons-material";
import { useState } from "react";
import ModelSelector from "./ModelSelector";
import { useUser } from "../../../context/UserContext";

interface Props {
  model: string;
  onModelChange: (value: string) => void;
  onSendMessage: (message: string, model: string, useStructured?: boolean) => void;
  isLoading?: boolean;
}

const InputFooter = ({ model, onModelChange, onSendMessage, isLoading = false }: Props) => {
  const { setIsVoiceChatOpen, aiContext } = useUser();
  const [message, setMessage] = useState('');
  const [useStructured, setUseStructured] = useState(false);

  const handleSendMessage = () => {
    if (message.trim() && !isLoading) {
      onSendMessage(message.trim(), model, useStructured);
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Box
      sx={{
        p: "2px",
        borderRadius: "20px",
        background: "linear-gradient(to right, #4cd2c7, #5c6ac4)",
        position: "absolute",
        width: "95%",
        maxWidth: "600px",
        height: "100px",
        bottom: "5%",
        left: "50%",
        transform: "translateX(-50%)",
      }}
    >
      <Box
        sx={{
          px: 1,
          borderRadius: "20px",
          backgroundColor: "#fff",
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", height: "40px", gap: 1 }}>
          <IconButton sx={{ p: 0.5, height: "32px", width: "32px" }}>
            <Add sx={{ color: "black" }} />
          </IconButton>

          {/* Mode Selector */}
          <ModelSelector />

          {/* Model Selector - Only show in Ask mode */}
          {aiContext.mode === 'ask' && (
            <FormControl
              sx={{
                height: "32px",
                "& .MuiOutlinedInput-notchedOutline": { border: "none" },
                "& .MuiSelect-select": {
                  padding: "4px 32px 4px 8px",
                  color: "black",
                  display: "flex",
                  alignItems: "center",
                  height: "32px",
                },
                "& .MuiSelect-icon": { color: "black" },
              }}
            >
              <Select
                value={model}
                onChange={(e) => onModelChange(e.target.value)}
                displayEmpty
                renderValue={(selected) => (selected ? selected : "GPT-4")}
                sx={{ height: "32px", minHeight: "32px", fontWeight: 530 }}
              >
                <MenuItem value="gpt-4">GPT-4</MenuItem>
                <MenuItem value="claude-3">Claude 3</MenuItem>
                <MenuItem value="gemini-1.5">Gemini 1.5</MenuItem>
              </Select>
            </FormControl>
          )}

          {/* Structured Response Toggle - Only show in Ask mode */}
          {aiContext.mode === 'ask' && (
            <Tooltip title="Enable structured responses with thinking, planning, and execution phases">
              <Box sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
                <Psychology sx={{ fontSize: 16, color: useStructured ? '#2B776E' : '#999', mr: 0.5 }} />
                <Switch
                  size="small"
                  checked={useStructured}
                  onChange={(e) => setUseStructured(e.target.checked)}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: '#2B776E',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: '#2B776E',
                    },
                  }}
                />
              </Box>
            </Tooltip>
          )}
        </Box>
        <Box sx={{ display: "flex", height: "60%", alignItems: "center" }}>
          <InputBase
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={aiContext.mode === 'agentic' ? "Describe what you want me to do..." : "Enter or ask your query..."}
            disabled={isLoading}
            sx={{
              width: "90%",
              fontSize: "16px",
              pl: 1,
              '& input': {
                '&:disabled': {
                  color: '#999',
                }
              }
            }}
          />
          <Box sx={{ display: "flex", gap: 1 }}>
            <IconButton
              onClick={handleSendMessage}
              disabled={!message.trim() || isLoading}
              sx={{
                position: "relative",
                zIndex: 2000,
                '&:disabled': {
                  opacity: 0.5,
                }
              }}
            >
              <Send sx={{ fontSize: 20, color: message.trim() ? "#2B776E" : "#ccc" }} />
            </IconButton>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                backgroundColor: "#121212",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <IconButton sx={{ position: "relative", zIndex: 2000 }} onClick={() => {
                setIsVoiceChatOpen(true)
              }}>
                <Avatar src="/voiceChat.svg" alt="voice chat" sx={{ height: 24, width: "auto" }} />
              </IconButton>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  )
};

export default InputFooter;