import { Box, Typography, Avatar, Chip } from "@mui/material";

interface Props {
  sender: string;
  message: string;
  model?: string;
  timestamp?: string;
}

const MessageBubble = ({ sender, message, model, timestamp }: Props) => {
  const isUser = sender === "user";

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Box sx={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", mb: 2 }}>
      <Box
        sx={{
          p: 1.5,
          backgroundColor: "#f9f9f9",
          borderRadius: "8px",
          maxWidth: "100%",
          boxShadow: "0px 1px 5px rgba(0,0,0,0.1)",
          whiteSpace: "pre-line",
          fontSize: "14px",
          display: "flex",
          gap: 1,
          position: "relative",
          border: "1px solid #e0e0e0"
        }}
      >
        {isUser && (
          <Avatar sx={{
            width: 30,
            height: 30,
            fontSize: 12,
            backgroundColor: "#2B776E",
            fontFamily: "Space Grotesk, sans-serif"
          }}>
            U
          </Avatar>
        )}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
          <Typography sx={{
            fontSize: "14px",
            width: "250px",
            fontFamily: "Inter, sans-serif",
            lineHeight: 1.5,
            color: "#333"
          }}>
            {message}
          </Typography>
          {!isUser && model && (
            <Chip
              label={model}
              size="small"
              sx={{
                fontSize: "10px",
                height: "20px",
                backgroundColor: "#2B776E",
                color: "white",
                fontFamily: "Inter, sans-serif",
                fontWeight: 500
              }}
            />
          )}
          {timestamp && (
            <Typography variant="caption" sx={{
              color: "#999",
              fontSize: "11px",
              fontFamily: "Inter, sans-serif"
            }}>
              {formatTime(timestamp)}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default MessageBubble;