import React from "react";
import { Editor } from "@tiptap/react";
import { Box, IconButton } from "@mui/material";
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatUnderlinedIcon from "@mui/icons-material/FormatUnderlined";

const SelectionBubbleMenu = ({ editor }: { editor: Editor }) => {
  if (!editor) return null;

  return (
    <Box
      sx={{
        background: "#fff",
        boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
        padding: "6px",
        borderRadius: "8px",
        display: "flex",
        gap: "6px",
      }}
    >
      <IconButton size="small" onClick={() => editor.chain().focus().toggleBold().run()}>
        <FormatBoldIcon />
      </IconButton>

      <IconButton size="small" onClick={() => editor.chain().focus().toggleItalic().run()}>
        <FormatItalicIcon />
      </IconButton>

      <IconButton size="small" onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <FormatUnderlinedIcon />
      </IconButton>
    </Box>
  );
};

export default SelectionBubbleMenu;
