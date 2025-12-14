import React, { useState } from "react";
import { Editor } from "@tiptap/react";
import {
  Box,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Popover,
} from "@mui/material";
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import StrikethroughSIcon from "@mui/icons-material/StrikethroughS";
import FormatUnderlinedIcon from "@mui/icons-material/FormatUnderlined";
import LinkIcon from "@mui/icons-material/Link";
import FormatAlignLeftIcon from "@mui/icons-material/FormatAlignLeft";
import FormatAlignCenterIcon from "@mui/icons-material/FormatAlignCenter";
import FormatAlignRightIcon from "@mui/icons-material/FormatAlignRight";
import FormatAlignJustifyIcon from "@mui/icons-material/FormatAlignJustify";
import FormatColorTextIcon from "@mui/icons-material/FormatColorText";
import CommentIcon from "@mui/icons-material/Comment";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { SketchPicker } from "react-color";

interface RichTextToolbarProps {
  editor: Editor;
}

const RichTextToolbar: React.FC<RichTextToolbarProps> = ({ editor }) => {
  const [headingAnchor, setHeadingAnchor] = useState<null | HTMLElement>(null);
  const [colorAnchor, setColorAnchor] = useState<null | HTMLElement>(null);
  const [alignmentAnchor, setAlignmentAnchor] = useState<null | HTMLElement>(null);

  if (!editor) return null;

  const isBold = editor.isActive("bold");
  const isItalic = editor.isActive("italic");
  const isStrike = editor.isActive("strike");
  const isUnderline = editor.isActive("underline");

  const handleHeadingSelect = (level: 1 | 2 | 3 | null) => {
    if (level === null) {
      editor.chain().focus().setParagraph().run();
    } else {
      editor.chain().focus().toggleHeading({ level }).run();
    }
    setHeadingAnchor(null);
  };

  const handleColorChange = (color: any) => {
    editor.chain().focus().setColor(color.hex).run();
  };

  const handleAlignmentSelect = (align: "left" | "center" | "right" | "justify") => {
    editor.chain().focus().setTextAlign(align).run();
    setAlignmentAnchor(null);
  };

  const getCurrentHeading = () => {
    if (editor.isActive("heading", { level: 1 })) return "Heading 1";
    if (editor.isActive("heading", { level: 2 })) return "Heading 2";
    if (editor.isActive("heading", { level: 3 })) return "Heading 3";
    return "Paragraph";
  };

  const getCurrentAlignment = () => {
    if (editor.isActive({ textAlign: "left" })) return "left";
    if (editor.isActive({ textAlign: "center" })) return "center";
    if (editor.isActive({ textAlign: "right" })) return "right";
    if (editor.isActive({ textAlign: "justify" })) return "justify";
    return "left";
  };

  const getCurrentColor = () => {
    const color = editor.getAttributes("textStyle").color;
    return color || "#000000";
  };

  return (
    <Box
      sx={{
        background: "#ffffff",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
        padding: "4px 8px",
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        gap: "4px",
        border: "1px solid #e0e0e0",
      }}
    >
      {/* Drag Handle */}
      <IconButton
        size="small"
        sx={{
          padding: "4px",
          cursor: "grab",
          "&:active": { cursor: "grabbing" },
        }}
      >
        <DragIndicatorIcon sx={{ fontSize: "18px", color: "#666" }} />
      </IconButton>

      {/* Heading Dropdown */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
          padding: "4px 8px",
          borderRadius: "4px",
          "&:hover": { backgroundColor: "#f5f5f5" },
        }}
        onClick={(e) => setHeadingAnchor(e.currentTarget)}
      >
        <Box sx={{ fontSize: "14px", fontWeight: 500, color: "#333", marginRight: "4px" }}>
          {getCurrentHeading()}
        </Box>
        <ArrowDropDownIcon sx={{ fontSize: "16px", color: "#666" }} />
      </Box>
      <Menu
        anchorEl={headingAnchor}
        open={Boolean(headingAnchor)}
        onClose={() => setHeadingAnchor(null)}
      >
        <MenuItem onClick={() => handleHeadingSelect(null)}>Paragraph</MenuItem>
        <MenuItem onClick={() => handleHeadingSelect(1)}>Heading 1</MenuItem>
        <MenuItem onClick={() => handleHeadingSelect(2)}>Heading 2</MenuItem>
        <MenuItem onClick={() => handleHeadingSelect(3)}>Heading 3</MenuItem>
      </Menu>

      <Divider orientation="vertical" flexItem sx={{ margin: "0 4px" }} />

      {/* Bold */}
      <IconButton
        size="small"
        onClick={() => editor.chain().focus().toggleBold().run()}
        sx={{
          padding: "6px",
          backgroundColor: isBold ? "#e3f2fd" : "transparent",
          "&:hover": { backgroundColor: isBold ? "#bbdefb" : "#f5f5f5" },
        }}
      >
        <FormatBoldIcon sx={{ fontSize: "18px" }} />
      </IconButton>

      {/* Italic */}
      <IconButton
        size="small"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        sx={{
          padding: "6px",
          backgroundColor: isItalic ? "#e3f2fd" : "transparent",
          "&:hover": { backgroundColor: isItalic ? "#bbdefb" : "#f5f5f5" },
        }}
      >
        <FormatItalicIcon sx={{ fontSize: "18px" }} />
      </IconButton>

      {/* Strikethrough */}
      <IconButton
        size="small"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        sx={{
          padding: "6px",
          backgroundColor: isStrike ? "#e3f2fd" : "transparent",
          "&:hover": { backgroundColor: isStrike ? "#bbdefb" : "#f5f5f5" },
        }}
      >
        <StrikethroughSIcon sx={{ fontSize: "18px" }} />
      </IconButton>

      {/* Underline */}
      <IconButton
        size="small"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        sx={{
          padding: "6px",
          backgroundColor: isUnderline ? "#e3f2fd" : "transparent",
          "&:hover": { backgroundColor: isUnderline ? "#bbdefb" : "#f5f5f5" },
        }}
      >
        <FormatUnderlinedIcon sx={{ fontSize: "18px" }} />
      </IconButton>

      {/* Link */}
      <IconButton
        size="small"
        onClick={() => {
          if (editor.isActive("link")) {
            editor.chain().focus().unsetLink().run();
          } else {
            const url = window.prompt("Enter URL:");
            if (url) {
              editor.chain().focus().setLink({ href: url }).run();
            }
          }
        }}
        sx={{
          padding: "6px",
          backgroundColor: editor.isActive("link") ? "#e3f2fd" : "transparent",
          "&:hover": { backgroundColor: editor.isActive("link") ? "#bbdefb" : "#f5f5f5" },
        }}
      >
        <LinkIcon sx={{ fontSize: "18px" }} />
      </IconButton>

      {/* Alignment */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
          padding: "4px",
          borderRadius: "4px",
          "&:hover": { backgroundColor: "#f5f5f5" },
        }}
        onClick={(e) => setAlignmentAnchor(e.currentTarget)}
      >
        {getCurrentAlignment() === "left" && (
          <FormatAlignLeftIcon sx={{ fontSize: "18px", color: "#666" }} />
        )}
        {getCurrentAlignment() === "center" && (
          <FormatAlignCenterIcon sx={{ fontSize: "18px", color: "#666" }} />
        )}
        {getCurrentAlignment() === "right" && (
          <FormatAlignRightIcon sx={{ fontSize: "18px", color: "#666" }} />
        )}
        {getCurrentAlignment() === "justify" && (
          <FormatAlignJustifyIcon sx={{ fontSize: "18px", color: "#666" }} />
        )}
      </Box>
      <Menu
        anchorEl={alignmentAnchor}
        open={Boolean(alignmentAnchor)}
        onClose={() => setAlignmentAnchor(null)}
      >
        <MenuItem onClick={() => handleAlignmentSelect("left")}>
          <FormatAlignLeftIcon sx={{ marginRight: "8px" }} />
          Left
        </MenuItem>
        <MenuItem onClick={() => handleAlignmentSelect("center")}>
          <FormatAlignCenterIcon sx={{ marginRight: "8px" }} />
          Center
        </MenuItem>
        <MenuItem onClick={() => handleAlignmentSelect("right")}>
          <FormatAlignRightIcon sx={{ marginRight: "8px" }} />
          Right
        </MenuItem>
        <MenuItem onClick={() => handleAlignmentSelect("justify")}>
          <FormatAlignJustifyIcon sx={{ marginRight: "8px" }} />
          Justify
        </MenuItem>
      </Menu>

      <Divider orientation="vertical" flexItem sx={{ margin: "0 4px" }} />

      {/* Color Picker */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
          padding: "4px 8px",
          borderRadius: "4px",
          "&:hover": { backgroundColor: "#f5f5f5" },
        }}
        onClick={(e) => setColorAnchor(e.currentTarget)}
      >
        <Box
          sx={{
            width: "16px",
            height: "16px",
            backgroundColor: getCurrentColor(),
            borderRadius: "2px",
            marginRight: "4px",
            border: "1px solid #ccc",
          }}
        />
        <ArrowDropDownIcon sx={{ fontSize: "16px", color: "#666" }} />
      </Box>
      <Popover
        open={Boolean(colorAnchor)}
        anchorEl={colorAnchor}
        onClose={() => setColorAnchor(null)}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
      >
        <SketchPicker
          color={getCurrentColor()}
          onChange={handleColorChange}
        />
      </Popover>

      <Divider orientation="vertical" flexItem sx={{ margin: "0 4px" }} />

      {/* Comment */}
      <IconButton
        size="small"
        onClick={() => {
          // TODO: Implement comment functionality
          console.log("Add comment");
        }}
        sx={{
          padding: "6px",
          "&:hover": { backgroundColor: "#f5f5f5" },
        }}
      >
        <CommentIcon sx={{ fontSize: "18px" }} />
      </IconButton>
    </Box>
  );
};

export default RichTextToolbar;

