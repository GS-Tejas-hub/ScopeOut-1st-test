import React, { useState } from "react";
import { Box, IconButton, Tooltip, Divider, Menu, MenuItem } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import LinkIcon from "@mui/icons-material/Link";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";

interface Props {
  onDownloadPDF: () => void;
  onDownloadDOCX: () => void;
  onDownloadHTML: () => void;
  onCopy: () => void;
  onToggleHide: () => void;
  isHidden: boolean;
  onCut?: () => void;
  onPaste?: () => void;
  onCopyLink?: () => void;
  onDelete?: () => void;
  onAddComment?: () => void;
  onWrapInSection?: () => void;
  onSaveTemplate?: () => void;
  onReset?: () => void;
}

const DocumentToolbar: React.FC<Props> = ({
  onDownloadPDF,
  onDownloadDOCX,
  onDownloadHTML,
  onCopy,
  onToggleHide,
  isHidden,
  onCut,
  onPaste,
  onCopyLink,
  onDelete,
  onAddComment,
  onWrapInSection,
  onSaveTemplate,
  onReset,
}) => {
  const [downloadAnchor, setDownloadAnchor] = useState<null | HTMLElement>(null);
  const [moreMenuAnchor, setMoreMenuAnchor] = useState<null | HTMLElement>(null);

  const handleDownloadClick = (event: React.MouseEvent<HTMLElement>) => {
    setDownloadAnchor(event.currentTarget);
  };

  const handleDownloadClose = () => {
    setDownloadAnchor(null);
  };

  const handleDownloadPDF = () => {
    onDownloadPDF();
    handleDownloadClose();
  };

  const handleDownloadDOCX = () => {
    onDownloadDOCX();
    handleDownloadClose();
  };

  const handleDownloadHTML = () => {
    onDownloadHTML();
    handleDownloadClose();
  };

  const handleMoreMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMoreMenuAnchor(event.currentTarget);
  };

  const handleMoreMenuClose = () => {
    setMoreMenuAnchor(null);
  };

  // Determine keyboard modifier based on platform
  const keyboardModifier = navigator.platform.toLowerCase().includes('mac') ? 'cmd' : 'ctrl';

  const handleMenuAction = (action: string) => {
    switch (action) {
      case 'Copy':
        onCopy();
        break;
      case 'Cut':
        onCut?.();
        break;
      case 'Paste':
        onPaste?.();
        break;
      case 'Copy link to node':
        onCopyLink?.();
        break;
      case 'Delete':
        onDelete?.();
        break;
      case 'Add comment':
        onAddComment?.();
        break;
      case 'Wrap in a section':
        onWrapInSection?.();
        break;
      case 'Save as template':
        onSaveTemplate?.();
        break;
      case 'Reset Node':
        onReset?.();
        break;
    }
    handleMoreMenuClose();
  };

  return (
    <Box
      sx={{
        background: "#fff",
        borderRadius: "8px",
        border: "1px solid rgba(0, 0, 0, 0.08)",
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        padding: "0",
        display: "flex",
        alignItems: "center",
        height: "36px",
      }}
    >
      {/* Download Section */}
      <Tooltip title="Download">
        <IconButton 
          size="small" 
          onClick={handleDownloadClick} 
          sx={{ 
            padding: "8px 12px",
            borderRadius: "8px 0 0 8px",
            color: "#424242",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <DownloadIcon sx={{ fontSize: "20px" }} />
        </IconButton>
      </Tooltip>

      {/* Download Menu */}
      <Menu
        anchorEl={downloadAnchor}
        open={Boolean(downloadAnchor)}
        onClose={handleDownloadClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "left",
        }}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 120,
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
            borderRadius: "8px",
            border: "1px solid rgba(0, 0, 0, 0.08)",
          },
        }}
      >
        <MenuItem
          onClick={handleDownloadPDF}
          sx={{
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          PDF
        </MenuItem>
        <MenuItem
          onClick={handleDownloadDOCX}
          sx={{
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          .Docx
        </MenuItem>
        <MenuItem
          onClick={handleDownloadHTML}
          sx={{
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          HTML
        </MenuItem>
      </Menu>
      
      <Divider orientation="vertical" flexItem sx={{ borderColor: "rgba(0, 0, 0, 0.12)", height: "24px", alignSelf: "center" }} />
      
      {/* Copy Section */}
      <Tooltip title="Copy">
        <IconButton 
          size="small" 
          onClick={(e) => {
            e.stopPropagation();
            onCopy();
          }} 
          sx={{ 
            padding: "8px 12px",
            color: "#424242",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <ContentCopyIcon sx={{ fontSize: "20px" }} />
        </IconButton>
      </Tooltip>
      
      <Divider orientation="vertical" flexItem sx={{ borderColor: "rgba(0, 0, 0, 0.12)", height: "24px", alignSelf: "center" }} />
      
      {/* Eye/Visibility Section */}
      <Tooltip title={isHidden ? "Show" : "Hide"}>
        <IconButton 
          size="small" 
          onClick={onToggleHide} 
          sx={{ 
            padding: "8px 12px",
            color: "#424242",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          {isHidden ? (
            <VisibilityIcon sx={{ fontSize: "20px" }} />
          ) : (
            <VisibilityOffIcon sx={{ fontSize: "20px" }} />
          )}
        </IconButton>
      </Tooltip>
      
      <Divider orientation="vertical" flexItem sx={{ borderColor: "rgba(0, 0, 0, 0.12)", height: "24px", alignSelf: "center" }} />
      
      {/* More Options Section */}
      <Tooltip title="More options">
        <IconButton 
          size="small" 
          onClick={handleMoreMenuOpen}
          sx={{ 
            padding: "8px 12px",
            borderRadius: "0 8px 8px 0",
            color: "#424242",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <MoreVertIcon sx={{ fontSize: "20px" }} />
        </IconButton>
      </Tooltip>

      {/* More Options Menu */}
      <Menu
        anchorEl={moreMenuAnchor}
        open={Boolean(moreMenuAnchor)}
        onClose={handleMoreMenuClose}
        onClick={(e) => e.stopPropagation()}
        PaperProps={{
          sx: {
            minWidth: 200,
            mt: 1,
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
            borderRadius: "8px",
            border: "1px solid rgba(0, 0, 0, 0.08)",
          },
        }}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <MenuItem
          onClick={() => handleMenuAction('Copy')}
          sx={{
            display: "flex",
            justifyContent: "space-between",
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <ContentCopyIcon sx={{ fontSize: "18px" }} />
            <span>Copy</span>
          </Box>
          <span style={{ color: "#888", marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+C</span>
        </MenuItem>
        <MenuItem
          onClick={() => handleMenuAction('Cut')}
          sx={{
            display: "flex",
            justifyContent: "space-between",
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <ContentCopyIcon sx={{ fontSize: "18px" }} />
            <span>Cut</span>
          </Box>
          <span style={{ color: "#888", marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+X</span>
        </MenuItem>
        <MenuItem
          onClick={() => handleMenuAction('Paste')}
          sx={{
            display: "flex",
            justifyContent: "space-between",
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <ContentCopyIcon sx={{ fontSize: "18px" }} />
            <span>Paste</span>
          </Box>
          <span style={{ color: "#888", marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+V</span>
        </MenuItem>
        <MenuItem
          onClick={() => handleMenuAction('Copy link to node')}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <LinkIcon sx={{ fontSize: "18px" }} />
          <span>Copy link to node</span>
        </MenuItem>
        <MenuItem
          onClick={() => handleMenuAction('Delete')}
          sx={{
            display: "flex",
            justifyContent: "space-between",
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <CloseIcon sx={{ fontSize: "18px" }} />
            <span>Delete</span>
          </Box>
          <span style={{ color: "#888", marginLeft: 16, fontSize: 13 }}>backspace</span>
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem
          onClick={() => handleMenuAction('Add comment')}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <AddIcon sx={{ fontSize: "18px" }} />
          <span>Add comment</span>
        </MenuItem>
        <MenuItem
          onClick={() => handleMenuAction('Wrap in a section')}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <AddIcon sx={{ fontSize: "18px" }} />
          <span>Wrap in a section</span>
        </MenuItem>
        <MenuItem
          onClick={() => handleMenuAction('Save as template')}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <ContentCopyIcon sx={{ fontSize: "18px" }} />
          <span>Save as template</span>
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem
          onClick={() => handleMenuAction('Reset Node')}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            padding: "12px 16px",
            fontSize: "14px",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <RefreshIcon sx={{ fontSize: "18px" }} />
          <span>Reset Node</span>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default DocumentToolbar;
