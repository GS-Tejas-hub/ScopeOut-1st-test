import React, { useRef, useState, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import { NodeProps } from "@xyflow/react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import Color from "@tiptap/extension-color";
import TypographyExtension from "@tiptap/extension-typography";
import Placeholder from "@tiptap/extension-placeholder";
import DocumentToolbar from "./DocumentToolbar";
import RichTextToolbar from "./RichTextToolbar";
import { DocNodeData } from "./types";
import { exportToPDF, exportToDOCX, exportToHTML } from "./exportUtils";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useSlashCommand } from "./useSlashCommand";
import { SlashCommand } from "./SlashCommand";
import "./DocNode.css";

const DocNode: React.FC<NodeProps<any>> = ({ id, data }) => {
  const nodeData = data as DocNodeData;
  const [title, setTitle] = useState(nodeData.title || "Untitled Doc");
  const [content, setContent] = useState(nodeData.content || "<p></p>");
  const [isHidden, setIsHidden] = useState(nodeData.isHidden || false);
  const [isEditing, setIsEditing] = useState(false);
  const [toolbarPos, setToolbarPos] = useState<{ x: number; y: number } | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const titleEditorRef = useRef<HTMLDivElement>(null);
  const contentEditorRef = useRef<HTMLDivElement>(null);
  const isUpdatingTitleRef = useRef(false);
  const isUpdatingContentRef = useRef(false);

  // TipTap Editor for Title (h1)
  const titleEditor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1] },
        paragraph: false,
        blockquote: false,
        codeBlock: false,
        horizontalRule: false,
        hardBreak: false,
        listItem: false,
        orderedList: false,
        bulletList: false,
      }),
      Placeholder.configure({
        placeholder: "Untitled Doc",
        showOnlyWhenEditable: true,
        showOnlyCurrent: false,
      }),
    ],
    content: `<h1>${title}</h1>`,
    editorProps: {
      attributes: {
        class: "doc-title-editor",
        "data-no-drag": "true",
      },
    },
    onUpdate({ editor }) {
      // Prevent infinite loops
      if (isUpdatingTitleRef.current) return;

      // Extract text content from h1
      const textContent = editor.getText();
      const newTitle = textContent.trim() || "Untitled Doc";

      // Only update if title actually changed
      if (newTitle !== title) {
        isUpdatingTitleRef.current = true;
        setTitle(newTitle);
        nodeData.onTitleChange?.(id, newTitle);
        // Reset flag after a short delay
        setTimeout(() => {
          isUpdatingTitleRef.current = false;
        }, 0);
      }
    },
  });

  // TipTap Editor for Content
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Color,
      TypographyExtension,
      Placeholder.configure({
        placeholder: "Start typing here",
      }),
    ],
    content,
    editorProps: {
      attributes: {
        class: "doc-editor-content",
        "data-no-drag": "true",
      },
    },
    onUpdate({ editor }) {
      // Prevent infinite loops
      if (isUpdatingContentRef.current) return;

      const html = editor.getHTML();

      // Only update if content actually changed
      if (html !== content) {
        isUpdatingContentRef.current = true;
        setContent(html);
        nodeData.onContentChange?.(id, html);
        // Reset flag after a short delay
        setTimeout(() => {
          isUpdatingContentRef.current = false;
        }, 0);
      }
    },
    onSelectionUpdate({ editor }) {
      const { from, to } = editor.state.selection;
      if (from === to) return setToolbarPos(null);

      const start = editor.view.coordsAtPos(from);
      const rect = wrapperRef.current?.getBoundingClientRect();
      if (!rect) return;

      setToolbarPos({
        x: start.left - rect.left,
        y: start.top - rect.top - 40,
      });
    },
  });

  // Export handlers - include title in exports
  const onPDF = () => {
    const fullContent = `<h1>${title}</h1>${content}`;
    exportToPDF(fullContent, `${title}.pdf`);
  };
  const onDOCX = () => {
    const fullContent = `<h1>${title}</h1>${content}`;
    exportToDOCX(fullContent, `${title}.docx`);
  };
  const onHTML = () => {
    const fullContent = `<h1>${title}</h1>${content}`;
    exportToHTML(fullContent, `${title}.html`);
  };

  // Toggle hide
  const toggleHidden = () => {
    setIsHidden(!isHidden);
    nodeData.onToggleHide?.(id, !isHidden);
  };

  // Copy
  const handleCopy = () => {
    if (nodeData.onCopy) {
      nodeData.onCopy(id, { x: 0, y: 0 });
    } else {
      console.warn('onCopy handler not available for doc node:', id);
    }
  };

  // Cut
  const handleCut = () => {
    if (nodeData.onCut) {
      nodeData.onCut(id);
    } else {
      // Fallback to canvas action
      try {
        window.dispatchEvent(new CustomEvent('canvasCut'));
      } catch (e) {
        console.warn('Cut action failed:', e);
      }
    }
  };

  // Paste
  const handlePaste = () => {
    try {
      window.dispatchEvent(new CustomEvent('canvasPaste'));
    } catch (e) {
      console.warn('Paste action failed:', e);
    }
  };

  // Copy link to node
  const handleCopyLink = () => {
    try {
      const u = new URL(window.location.href);
      u.hash = id;
      navigator.clipboard?.writeText(u.toString());
    } catch (e) {
      console.warn('Copy link failed:', e);
    }
  };

  // Delete
  const handleDelete = () => {
    if (nodeData.onDelete) {
      nodeData.onDelete(id);
    } else {
      // Fallback to canvas action
      try {
        window.dispatchEvent(new CustomEvent('canvasDelete'));
      } catch (e) {
        console.warn('Delete action failed:', e);
      }
    }
  };

  // Add comment
  const handleAddComment = () => {
    if (nodeData.onAddComment) {
      nodeData.onAddComment();
    } else {
      // Fallback to canvas action
      try {
        window.dispatchEvent(new CustomEvent('canvasAddComment'));
      } catch (e) {
        console.warn('Add comment action failed:', e);
      }
    }
  };

  // Wrap in a section
  const handleWrapInSection = () => {
    if (nodeData.onWrapInSection) {
      nodeData.onWrapInSection();
    } else {
      // Fallback to canvas action
      try {
        window.dispatchEvent(new CustomEvent('canvasWrapInSection'));
      } catch (e) {
        console.warn('Wrap in section action failed:', e);
      }
    }
  };

  // Save as template
  const handleSaveTemplate = () => {
    if (nodeData.onSaveTemplate) {
      nodeData.onSaveTemplate();
    } else {
      console.warn('Save as template handler not available');
    }
  };

  // Reset Node
  const handleReset = () => {
    if (nodeData.onReset) {
      nodeData.onReset();
    } else {
      console.warn('Reset handler not available');
    }
  };

  // Helper function to determine if dragging should be allowed (similar to sticky notes)
  const shouldAllowDrag = (target: HTMLElement) => {
    // Never allow drag if clicking on editor content
    if (titleEditorRef.current && titleEditorRef.current.contains(target)) {
      return false;
    }
    if (contentEditorRef.current && contentEditorRef.current.contains(target)) {
      return false;
    }

    // Never allow drag if clicking on ProseMirror editor
    if (target.closest('.ProseMirror')) {
      return false;
    }

    // Never allow drag if clicking on editor wrapper areas
    if (
      target.closest('[data-no-drag="true"]') ||
      target.closest('.doc-editor-content') ||
      target.closest('.doc-title-editor')
    ) {
      return false;
    }

    // Allow drag for all other areas
    return true;
  };

  // Notify parent when editing state changes
  useEffect(() => {
    if (nodeData.onEditingChange) {
      nodeData.onEditingChange(id, isEditing);
    }
  }, [isEditing, id, nodeData]);

  // Handle click outside to exit edit mode
  useEffect(() => {
    if (!isEditing) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsEditing(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isEditing]);

  // Slash command hook for Notion-like editor
  const slashCommand = useSlashCommand(editor);

  // Sync title editor when nodeData.title changes externally
  useEffect(() => {
    if (titleEditor && nodeData.title && nodeData.title !== title && !isUpdatingTitleRef.current) {
      const currentText = titleEditor.getText().trim();
      if (currentText !== nodeData.title) {
        isUpdatingTitleRef.current = true;
        titleEditor.commands.setContent(`<h1>${nodeData.title}</h1>`);
        setTitle(nodeData.title);
        // Reset flag after update
        setTimeout(() => {
          isUpdatingTitleRef.current = false;
        }, 0);
      }
    }
  }, [nodeData.title, titleEditor, title]);


  if (!editor || !titleEditor) return null;

  // Handle mouse down - prevent dragging when clicking on editor content
  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;

    // Use helper function to determine if drag should be allowed
    if (!shouldAllowDrag(target)) {
      // Enter edit mode when clicking on editor content
      if (!isEditing) {
        setIsEditing(true);
      }
      // Stop event propagation to prevent React Flow from handling the drag
      e.stopPropagation();
      return; // Let text editing happen
    }

    // If clicking outside editor and we're in edit mode, exit edit mode
    if (isEditing) {
      setIsEditing(false);
    }
  };

  return (
    <Box className="doc-page-wrapper doc-node-wrapper">
      <Box
        className="doc-page"
        ref={wrapperRef}
        onMouseDown={handleMouseDown}
        sx={{
          cursor: isEditing ? 'text' : 'default',
        }}
      >
        {/* Floating toolbar */}
        <Box
          sx={{
            position: "absolute",
            top: "-40px",
            left: "0",
            zIndex: 20,
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <DocumentToolbar
            onDownloadPDF={onPDF}
            onDownloadDOCX={onDOCX}
            onDownloadHTML={onHTML}
            onCopy={handleCopy}
            onToggleHide={toggleHidden}
            isHidden={isHidden}
            onCut={handleCut}
            onPaste={handlePaste}
            onCopyLink={handleCopyLink}
            onDelete={handleDelete}
            onAddComment={handleAddComment}
            onWrapInSection={handleWrapInSection}
            onSaveTemplate={handleSaveTemplate}
            onReset={handleReset}
          />
        </Box>

        {/* Content wrapper - handles hide/show like blank node */}
        <Box sx={{ position: "relative" }}>
          <Box
            sx={{
              opacity: isHidden ? 0 : 1,
              backgroundColor: isHidden ? "#C7CACD" : "transparent",
              transition: "opacity 0.2s ease, background-color 0.2s ease",
            }}
          >
            {/* Title - Editable h1 */}
            <Box
              ref={titleEditorRef}
              className="nodrag nopan"
              sx={{
                marginBottom: "24px",
                textAlign: "left",
              }}
              data-no-drag="true"
              onMouseDown={(e) => {
                // Enter edit mode when clicking on title
                if (!isEditing) {
                  setIsEditing(true);
                }
                e.stopPropagation();
              }}
            >
              <EditorContent editor={titleEditor} />
            </Box>

            {/* Rich Text Toolbar - shows when text is selected */}
            {toolbarPos && !isHidden && (
              <Box
                sx={{
                  position: "absolute",
                  left: toolbarPos.x,
                  top: toolbarPos.y,
                  transform: "translateX(-50%)",
                  zIndex: 40,
                }}
              >
                <RichTextToolbar editor={editor} />
              </Box>
            )}

            {/* Editor */}
            <Box
              ref={contentEditorRef}
              className="nodrag nopan"
              sx={{
                position: "relative",
                minHeight: "200px",
              }}
              data-no-drag="true"
              onMouseDown={(e) => {
                // Enter edit mode when clicking on content editor
                if (!isEditing) {
                  setIsEditing(true);
                }
                e.stopPropagation();
              }}
            >
              <EditorContent editor={editor} />

              {/* Slash Command Menu */}
              {slashCommand.isOpen && (
                <Box
                  sx={{
                    position: "absolute",
                    left: `${slashCommand.position.x}px`,
                    top: `${slashCommand.position.y}px`,
                    zIndex: 50,
                  }}
                >
                  <SlashCommand
                    editor={editor}
                    items={slashCommand.items.map((item) => ({
                      ...item,
                      command: () => slashCommand.handleCommand(item),
                    }))}
                    selectedIndex={slashCommand.selectedIndex}
                    onSelect={slashCommand.setSelectedIndex}
                  />
                </Box>
              )}
            </Box>

            {/* AI Suggestion Box - Always below content */}
            <Box
              className="doc-ai-box"
              sx={{
                marginTop: "24px",
                position: "relative",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "linear-gradient(90deg, #e0f2f1 0%, #e8eaf6 100%)",
                  padding: "14px 18px",
                  borderRadius: "12px",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    transform: "translateY(-1px)",
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                  },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <AutoAwesomeIcon
                    sx={{
                      fontSize: "20px",
                      color: "#424242",
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: "15px",
                      color: "#424242",
                      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                      fontWeight: 400,
                    }}
                  >
                    Ask AI to generate desired documents for you
                  </Typography>
                </Box>
                <ArrowForwardIcon
                  sx={{
                    fontSize: "20px",
                    color: "#424242",
                  }}
                />
              </Box>
            </Box>
          </Box>

          {/* Hidden icon overlay - shows when document is hidden */}
          {isHidden && (
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 2,
              }}
            >
              <VisibilityOffIcon sx={{ fontSize: 48, color: "#D2D5D9" }} />
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default DocNode;
