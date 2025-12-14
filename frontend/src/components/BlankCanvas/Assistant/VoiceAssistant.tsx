import { useState, useEffect, useRef } from "react";
import MicIcon from "@mui/icons-material/Mic";
import CloseIcon from "@mui/icons-material/Close";
import { Avatar, Box, IconButton, Typography } from "@mui/material";
import { MicOff } from "@mui/icons-material";
import { useUser } from "../../../context/UserContext";

const VoiceAssistant = () => {
  const { setIsVoiceChatOpen } = useUser()
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [IsSpeaking, setIsSpeaking] = useState(false);
  const [spokenText, setSpokenText] = useState("");
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).webkitSpeechRecognition ||
      (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech Recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        transcript += event.results[i][0].transcript;
      }
      setSpokenText(transcript);
    };

    recognitionRef.current = recognition;
  }, []);

  const voiceChatStart = async () => {
    setIsSpeaking(true);
    try {
      if (!stream) {
        const streamSt = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        setStream(streamSt);
      }
      recognitionRef.current?.start();
    } catch (error: any) {
      console.log(error);
    }
  };

  const voiceChatStop = () => {
    setIsSpeaking(false);
    recognitionRef.current?.stop();
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  return (
    <Box
      sx={{
        position: "relative",
        height: "100vh",
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        flexDirection: "column",
        bgcolor: "#ffffff",
      }}
    >
      {/* Background Blur Gradient */}
      <Box
        sx={{
          position: "absolute",
          bottom: 0,
          width: "100%",
          height: "45%",
          background:
            "radial-gradient(circle at bottom, #1a5e7eff, #559ff5ff, #ffffff)",
          filter: "blur(40px)",
          animation: "moveGradient 10s ease-in-out infinite",
        }}
      />

      {/* Voice Mode Label */}
      <Typography
        variant="body2"
        sx={{
          color: "#444",
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Avatar
          src="/voiceBlack.svg"
          alt="voice chat"
          sx={{ height: 16, width: 16 }}
        />
        Voice mode
      </Typography>

      {/* Live Spoken Text */}
      <Typography
        variant="h6"
        sx={{
          mt: 2,
          textAlign: "center",
          fontWeight: 600,
          maxWidth: "80%",
          lineHeight: 1.5,
          position: "relative",
          zIndex: 10,
          bottom: 10,
        }}
      >
        {spokenText ||
          "How can I improve my design workflow with new design methods in the industry..."}
      </Typography>

      {/* Buttons */}
      <Box
        sx={{
          mt: 4,
          display: "flex",
          gap: 3,
        }}
      >
        {!IsSpeaking ? (
          <IconButton
            onClick={voiceChatStart}
            sx={{
              backgroundColor: "#656768ff",
              "&:hover": { backgroundColor: "#737577cb" },
            }}
          >
            <MicIcon />
          </IconButton>
        ) : (
          <IconButton
            onClick={voiceChatStop}
            sx={{
              backgroundColor: "#656768ff",
              "&:hover": { backgroundColor: "#737577cb" },
            }}
          >
            <MicOff />
          </IconButton>
        )}

        <IconButton
          onClick={() => {
            setIsVoiceChatOpen(false)
            voiceChatStop()
          }}
          sx={{
            backgroundColor: "#eb4959ff",
            "&:hover": { backgroundColor: "#e44e4ee0" },
          }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Gradient Animation Keyframes */}
      <style>
        {`
          @keyframes moveGradient {
            0% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
            100% { transform: translateY(0); }
          }
        `}
      </style>
    </Box>
  );
};

export default VoiceAssistant;
