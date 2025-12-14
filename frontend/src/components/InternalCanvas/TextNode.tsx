import React, { useState, useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import { TextToolbar } from './TextTool';

interface TextNodeProps {
    data: {
        id: string;
        content: string;
        formatting: {
            color: string;
            fontFamily: string;
            fontSize: string;
            bold: boolean;
            italic: boolean;
            underline: boolean;
            strikethrough: boolean;
            link: boolean;
            listType: string;
            textAlign: string;
        };
        onDelete: (id: string) => void;
        onContentChange: (id: string, content: string) => void;
        onFormattingChange: (id: string, formatting: any) => void;
    };
    selected?: boolean;
}

const TextNode: React.FC<TextNodeProps> = ({ data, selected }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [content, setContent] = useState(data.content);
    const contentRef = useRef<HTMLDivElement>(null);

    // Track if edit was entered via explicit double-click (select-all)
    const enteredByDoubleClickRef = useRef(false);

    useEffect(() => {
        if (isEditing && contentRef.current) {
            const element = contentRef.current;

            // Initialize editable content with current state without causing a React rerender
            if (element.textContent !== content) {
                element.textContent = content || '';
            }

            element.focus();

            // Apply current formatting to the contentEditable element
            element.style.color = data.formatting.color;
            element.style.fontSize = data.formatting.fontSize;
            element.style.fontFamily = data.formatting.fontFamily;
            element.style.fontWeight = data.formatting.bold ? 'bold' : 'normal';
            element.style.fontStyle = data.formatting.italic ? 'italic' : 'normal';
            element.style.textAlign = data.formatting.textAlign;

            // Handle text decoration
            const decorations: string[] = [];
            if (data.formatting.underline) decorations.push('underline');
            if (data.formatting.strikethrough) decorations.push('line-through');
            element.style.textDecoration = decorations.length > 0 ? decorations.join(' ') : 'none';

            // If we didn't enter by double-click and there's no meaningful selection, place caret at end
            const sel = window.getSelection();
            const hasMeaningfulSelection = !!sel && sel.rangeCount > 0 && !sel.getRangeAt(0).collapsed;
            const isAtStart = (() => {
                if (!sel || sel.rangeCount === 0) return true;
                const r = sel.getRangeAt(0);
                // If selection starts on the element itself at offset 0, consider at start
                return r.collapsed && r.startOffset === 0 && (r.startContainer === element || element.contains(r.startContainer));
            })();
            if (!enteredByDoubleClickRef.current && (!sel || sel.rangeCount === 0 || (!hasMeaningfulSelection && isAtStart))) {
                // Defer to end of tick to avoid fighting with focus
                setTimeout(() => {
                    if (contentRef.current) {
                        placeCaretAtEnd(contentRef.current);
                    }
                }, 0);
            }
            // Reset the flag after handling
            enteredByDoubleClickRef.current = false;
        }
    }, [isEditing, data.formatting, content]);

    const placeCaretAtEnd = (el: HTMLElement) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
    };

    const handleDoubleClick = () => {
        enteredByDoubleClickRef.current = true;
        setIsEditing(true);
        // Select all text when explicitly double-clicking
        setTimeout(() => {
            if (contentRef.current) {
                const range = document.createRange();
                range.selectNodeContents(contentRef.current);
                const selection = window.getSelection();
                selection?.removeAllRanges();
                selection?.addRange(range);
            }
        }, 0);
    };

    const toolbarInteractingRef = useRef(false);

    // Global listeners to detect interactions on toolbar popovers/menus rendered in portals
    useEffect(() => {
        const onPointerDown = (e: Event) => {
            const t = e.target as HTMLElement | null;
            if (!t) return;
            if (
                t.closest('[data-text-toolbar="true"]') ||
                t.closest('[role="menu"]') ||
                t.closest('.MuiPopover-root') ||
                t.closest('.MuiMenu-root') ||
                t.closest('.MuiPaper-root') ||
                t.closest('input[type="text"]')
            ) {
                toolbarInteractingRef.current = true;
            }
        };
        const onPointerUp = () => {
            // Release after current task to allow blur handler to refocus
            setTimeout(() => { toolbarInteractingRef.current = false; }, 0);
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('pointerup', onPointerUp, true);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown, true);
            document.removeEventListener('pointerup', onPointerUp, true);
        };
    }, []);

    const handleBlur = () => {
        if (toolbarInteractingRef.current) {
            // Keep editing if interacting with toolbar (including portal menus)
            setTimeout(() => contentRef.current?.focus(), 0);
            return;
        }
        setIsEditing(false);
        if (content !== data.content) {
            data.onContentChange(data.id, content);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleBlur();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            setContent(data.content);
            setIsEditing(false);
        }
    };

    const handleContentChange = (e: React.FormEvent<HTMLDivElement>) => {
        setContent(e.currentTarget.textContent || '');
    };

    const getTextStyles = () => {
        return {
            fontSize: data.formatting.fontSize,
            fontFamily: data.formatting.fontFamily,
            color: data.formatting.color,
            fontWeight: data.formatting.bold ? 'bold' : 'normal',
            fontStyle: data.formatting.italic ? 'italic' : 'normal',
            textDecoration: [
                data.formatting.underline ? 'underline' : '',
                data.formatting.strikethrough ? 'line-through' : '',
            ].filter(Boolean).join(' ') || 'none',
            textAlign: data.formatting.textAlign as any,
            lineHeight: 1.4,
            wordWrap: 'break-word' as const,
            overflowWrap: 'break-word' as const,
        };
    };

    const getListStyles = () => {
        if (data.formatting.listType === 'bullet') {
            return {
                listStyleType: 'disc',
                paddingLeft: '20px',
            };
        } else if (data.formatting.listType === 'number') {
            return {
                listStyleType: 'decimal',
                paddingLeft: '20px',
            };
        }
        return {};
    };

    const handleFormattingChange = (format: any, value: any) => {
        const next = { ...data.formatting, [format]: value };
        data.onFormattingChange(data.id, next);

        // Apply formatting immediately to the contentEditable element when editing
        if (isEditing && contentRef.current) {
            const element = contentRef.current;

            // Apply color formatting
            if (format === 'color') {
                const selection = window.getSelection();
                if (selection && selection.rangeCount > 0) {
                    const range = selection.getRangeAt(0);
                    if (!range.collapsed) {
                        // Apply color to selected text
                        document.execCommand('foreColor', false, value);
                    } else {
                        // Apply color to the entire element if no selection
                        element.style.color = value;
                    }
                } else {
                    element.style.color = value;
                }
            }

            // Apply other formatting styles
            if (format === 'fontSize') {
                element.style.fontSize = value;
            }
            if (format === 'fontFamily') {
                element.style.fontFamily = value;
            }
            if (format === 'bold') {
                element.style.fontWeight = value ? 'bold' : 'normal';
            }
            if (format === 'italic') {
                element.style.fontStyle = value ? 'italic' : 'normal';
            }
            if (format === 'underline') {
                const decorations = [];
                if (value) decorations.push('underline');
                if (data.formatting.strikethrough) decorations.push('line-through');
                element.style.textDecoration = decorations.length > 0 ? decorations.join(' ') : 'none';
            }
            if (format === 'strikethrough') {
                const decorations = [];
                if (data.formatting.underline) decorations.push('underline');
                if (value) decorations.push('line-through');
                element.style.textDecoration = decorations.length > 0 ? decorations.join(' ') : 'none';
            }
            if (format === 'textAlign') {
                element.style.textAlign = value;
            }
        }
    };

    const renderContent = () => {
        const lines = content.split('\n');

        if (data.formatting.listType !== 'none' && lines.length > 1) {
            // Render as list
            return (
                <ul style={{
                    ...getListStyles(),
                    backgroundColor: 'transparent',
                    border: 'none',
                    padding: 0,
                    margin: 0,
                }}>
                    {lines.map((line, index) => (
                        <li key={index} style={{
                            ...getTextStyles(),
                            backgroundColor: 'transparent',
                            border: 'none',
                            padding: 0,
                            margin: 0,
                            listStylePosition: 'inside',
                        }}>
                            {line}
                        </li>
                    ))}
                </ul>
            );
        } else {
            // Render as regular text
            return (
                <div
                    ref={contentRef}
                    contentEditable={isEditing}
                    suppressContentEditableWarning={true}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    onInput={handleContentChange}
                    style={{
                        ...getTextStyles(),
                        outline: 'none',
                        minHeight: 'auto',
                        cursor: isEditing ? 'text' : 'move',
                        backgroundColor: 'transparent',
                        border: 'none',
                        padding: 0,
                        margin: 0,
                        width: 'fit-content',
                        height: 'fit-content',
                        display: 'inline-block',
                        boxShadow: 'none',
                        userSelect: 'text'
                    }}
                >
                    {!isEditing && (
                        content === "Write a text" ? (
                            <span style={{ color: 'rgba(0, 0, 0, 0.5)', fontStyle: 'italic' }}>
                                <img src={require('../../assets/writetext.svg')} alt='write a text' />{content}
                            </span>
                        ) : (
                            content
                        )
                    )}
                </div>
            );
        }
    };

    return (
        <Box
            className="text-node-container"
            sx={{
                position: 'relative',
                border: (selected || isEditing) ? '1.5px solid #2B776E' : 'none',
                borderRadius: 4,
                padding: isEditing ? '2px 4px' : 0,
                margin: 0,
                backgroundColor: isEditing ? 'rgba(43,119,110,0.08)' : 'transparent',
                minWidth: 'auto',
                minHeight: 'auto',
                maxWidth: 'none',
                width: 'fit-content',
                height: 'fit-content',
                wordWrap: 'break-word',
                overflowWrap: 'break-word',
                cursor: isEditing ? 'text' : 'move',
                boxShadow: 'none',
            }}
            onClick={() => {
                if (!isEditing) {
                    setIsEditing(true);
                    setTimeout(() => {
                        if (contentRef.current) {
                            contentRef.current.focus();
                            placeCaretAtEnd(contentRef.current);
                        }
                    }, 0);
                }
            }}
            onMouseDown={(e) => { if (isEditing) { e.stopPropagation(); } }}
            onDoubleClick={handleDoubleClick}
        >
            {/* Text formatting toolbar shows only while editing */}
            {isEditing && (
                <Box
                    data-text-toolbar="true"
                    sx={{ position: 'absolute', left: '50%', top: 0, transform: 'translate(-50%, -140%)', zIndex: 10000, pointerEvents: 'auto' }}
                    onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); toolbarInteractingRef.current = true; }}
                    onPointerUp={() => { setTimeout(() => { toolbarInteractingRef.current = false; }, 0); }}
                >
                    <TextToolbar
                        onFormattingChange={handleFormattingChange}
                        currentFormatting={data.formatting}
                        editorRef={contentRef}
                    />
                </Box>
            )}

            {/* Text Content */}
            {renderContent()}
        </Box>
    );
};

export default TextNode;
