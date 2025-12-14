import React, { useEffect, useRef, useState, useCallback, memo, useMemo } from 'react';
import {
	Box,
	Paper,
	IconButton,
	Typography,
	Divider,
	Menu,
	MenuItem,
	ClickAwayListener,
	Tooltip,
	InputBase,
	TextField,
	ButtonBase
} from '@mui/material';
import {
	FormatBold,
	Link,
	StrikethroughS,
	FormatUnderlined,
	FormatListBulleted,
	FormatListNumbered,
	MoreVert,
	Check,
	DragIndicator,
	KeyboardArrowDown,
	LinkOff
} from '@mui/icons-material';
import { useUser } from '../../context/UserContext';
import { getKeyboardModifier } from '../../utils/functions';

// Font size options
const FONT_SIZES = {
	Small: '14px',
	Medium: '16px',
	Large: '18px',
};

// Font family options
const FONT_FAMILIES = {
	'Sans-serif': 'system-ui, -apple-system, sans-serif',
	'Serif': 'Georgia, serif',
};

// Sticky note color palette
const NOTE_COLORS = [
	'#FBBF24', // yellow
	'#F59E0B', // orange
	'#93C5FD', // light blue
	'#C4B5FD', // purple
	'#86EFAC', // mint green
	'#60A5FA', // blue
	'#BEF264', // lime
	'#22C55E', // green
	'#FFFFFF', // white
	'#000000', // black
];

// --- Formatting Button Component ---
type FormattingButtonProps = {
	title: string;
	selected: boolean;
	onClick: () => void;
	Icon: React.ElementType;
};

const FormattingButton = ({ title, selected, onClick, Icon }: FormattingButtonProps) => (
	<Tooltip title={title}>
		<IconButton
			size="small"
			onClick={(e) => {
				e.stopPropagation();
				onClick();
			}}
			onMouseDown={(e) => e.stopPropagation()}
			sx={{
				color: selected ? '#4B2996' : 'rgba(0,0,0,0.6)',
				backgroundColor: selected ? '#EDE9FE' : 'transparent',
				boxShadow: 'none',
				border: 'none',
				borderRadius: '6px',
				transition: 'all 0.2s ease',
				'&:hover': {
					borderRadius: "6px",
					backgroundColor: selected ? '#DDD6FE' : '#F3F4F6',
					color: selected ? '#4B2996' : 'rgba(0,0,0,0.87)',
					transform: 'scale(1.05)',
				},
			}}
		>
			<Icon fontSize="small" />
		</IconButton>
	</Tooltip>
);

const StickyNote = ({ data, id, selected, isMultiSelection }: { data: any, id: string, selected?: boolean, isMultiSelection?: boolean }) => {
	// Toolbar state
	const [showColorPalette, setShowColorPalette] = useState(false);
	const [showLinkInput, setShowLinkInput] = useState(false);
	const [linkValue, setLinkValue] = useState('');
	const [anchorElFont, setAnchorElFont] = useState<null | HTMLElement>(null);
	const [anchorElSize, setAnchorElSize] = useState<null | HTMLElement>(null);
	const [anchorElMore, setAnchorElMore] = useState<null | HTMLElement>(null);
	const [fontSize, setFontSize] = useState<keyof typeof FONT_SIZES | 'Custom'>('Small');
	const [customFontSize, setCustomFontSize] = useState('');
	const [fontFamily, setFontFamily] = useState<keyof typeof FONT_FAMILIES>('Sans-serif');
	const [savedSelection, setSavedSelection] = useState<Range | null>(null);
	const { user } = useUser();

	// Get the appropriate keyboard modifier based on OS
	const keyboardModifier = getKeyboardModifier();

	// Formatting state
	const [isBold, setIsBold] = useState(false);
	const [isStrikethrough, setIsStrikethrough] = useState(false);
	const [isUnderline, setIsUnderline] = useState(false);

	// Add state for list dropdown
	const [anchorElList, setAnchorElList] = useState<null | HTMLElement>(null);
	const [activeListType, setActiveListType] = useState<'none' | 'bullet' | 'number'>('none');
	const [hasLinkSelected, setHasLinkSelected] = useState(false);

	// Toolbar visibility state
	const [isEditing, setIsEditing] = useState(false);
	const [isSelected, setIsSelected] = useState(!!selected);
	const [wasEditingBeforeDrag, setWasEditingBeforeDrag] = useState(false);
	const [forceHideToolbar, setForceHideToolbar] = useState(false);

	// Check if this is a new sticky note (no content and not interacted with)
	const isNewNote = useMemo(() => {
		const hasContent = data.content && typeof data.content === 'string' && data.content.trim() !== '';
		return !hasContent;
	}, [data.content]);

	// Author name visibility state
	const [showAuthorName, setShowAuthorName] = useState(data.showAuthorName !== false); // Default to true

	// Drag state for smooth dragging
	const [isDragging, setIsDragging] = useState(false);
	const [hoverArea, setHoverArea] = useState<'text' | 'other' | null>(null);
	const [dragEndTimeout, setDragEndTimeout] = useState<NodeJS.Timeout | null>(null);

	// Check for global force hide flag only when needed
	useEffect(() => {
		const checkForceHide = () => {
			const globalForceHide = (window as any).__forceHideStickyToolbar;
			if (globalForceHide === id && !forceHideToolbar) {
				setForceHideToolbar(true);
			} else if (globalForceHide === null && forceHideToolbar) {
				setForceHideToolbar(false);
			}
		};

		// Check immediately
		checkForceHide();

		// Only check periodically if we're in editing mode (toolbar visible)
		if (isEditing) {
			const interval = setInterval(checkForceHide, 32); // Reduced to 30fps, only when needed
			return () => clearInterval(interval);
		}
	}, [id, isEditing, forceHideToolbar]);

	// Listen for global drag events from CanvasArea and also check for mouse events
	useEffect(() => {
		const handleGlobalDragStart = (event: CustomEvent) => {
			if (event.detail && event.detail.nodeId === id) {
				// Debug: console.log('Global drag start for:', id, 'current isEditing:', isEditing);
				setForceHideToolbar(true); // Immediately hide toolbar
				setWasEditingBeforeDrag(isEditing);
				setIsDragging(true);
			}
		};

		const handleGlobalDragEnd = (event: CustomEvent) => {
			if (event.detail && event.detail.nodeId === id) {
				// Debug: console.log('Global drag end for:', id, 'wasEditingBeforeDrag:', wasEditingBeforeDrag);
				setIsDragging(false);
				setForceHideToolbar(false); // Allow toolbar to show again

				// Restore editing state if it was active before drag
				if (wasEditingBeforeDrag) {
					setIsEditing(true);
				}

				setWasEditingBeforeDrag(false);
			}
		};

		// Only listen for mouse events if we're in editing mode
		let handleMouseDown: ((event: MouseEvent) => void) | null = null;
		let handleMouseUp: ((event: MouseEvent) => void) | null = null;

		if (isEditing) {
			handleMouseDown = (event: MouseEvent) => {
				const target = event.target as HTMLElement;
				const nodeElement = target.closest(`[data-id="${id}"]`);

				if (nodeElement) {
					// Ignore clicks on toolbar or its menus/popovers
					const isToolbarInteraction = !!(
						target.closest('[data-toolbar="true"]') ||
						target.closest('.MuiTooltip-popper') ||
						target.closest('.MuiMenu-root') ||
						target.closest('.MuiPaper-root') ||
						target.closest('.MuiMenuItem-root') ||
						target.closest('.MuiIconButton-root') ||
						target.closest('.MuiButtonBase-root')
					);
					if (isToolbarInteraction) {
						return; // Do not hide toolbar or mark dragging for toolbar interactions
					}

					// Check if this is not a text editing interaction
					const editorElement = editorRef.current;
					const isTextInteraction = editorElement && editorElement.contains(target);

					if (!isTextInteraction) {
						setForceHideToolbar(true); // Immediately hide toolbar
						setWasEditingBeforeDrag(isEditing);
						setIsDragging(true);
					}
				}
			};

			handleMouseUp = () => {
				if (isDragging) {
					setIsDragging(false);
					setForceHideToolbar(false); // Allow toolbar to show again

					// Restore editing state if it was active before drag
					if (wasEditingBeforeDrag) {
						setIsEditing(true);
					}

					setWasEditingBeforeDrag(false);
				}
			};

			document.addEventListener('mousedown', handleMouseDown);
			document.addEventListener('mouseup', handleMouseUp);
		}

		window.addEventListener('stickyNoteDragStart', handleGlobalDragStart as EventListener);
		window.addEventListener('stickyNoteDragEnd', handleGlobalDragEnd as EventListener);

		return () => {
			window.removeEventListener('stickyNoteDragStart', handleGlobalDragStart as EventListener);
			window.removeEventListener('stickyNoteDragEnd', handleGlobalDragEnd as EventListener);
			if (handleMouseDown) {
				document.removeEventListener('mousedown', handleMouseDown);
			}
			if (handleMouseUp) {
				document.removeEventListener('mouseup', handleMouseUp);
			}
		};
	}, [id, isEditing, wasEditingBeforeDrag, isDragging]);

	// Resize state
	const [dimensions, setDimensions] = useState({ width: (typeof data?.width === 'number' ? data.width : 250), height: (typeof data?.height === 'number' ? data.height : 250) });
	const [isResizing, setIsResizing] = useState(false);
	const [, setResizeHandle] = useState<string | null>(null);

	// Notify parent when editing state changes
	useEffect(() => {
		if (data.onEditingChange) {
			data.onEditingChange(id, isEditing);
		}
	}, [isEditing, id, data]);

	// Update parent about selection state to control node draggability
	// Node should only be draggable when NOT selected or when in edit mode with drag handle
	useEffect(() => {
		if (data.onSelectionChange) {
			data.onSelectionChange(id, isSelected);
		}
	}, [isSelected, id, data]);

	// Adopt external width/height set on node data (e.g., group scaling)
	useEffect(() => {
		if (!isResizing) {
			const w = typeof data?.width === 'number' ? data.width : undefined;
			const h = typeof data?.height === 'number' ? data.height : undefined;
			if (typeof w === 'number' || typeof h === 'number') {
				setDimensions((prev) => ({ width: typeof w === 'number' ? w : prev.width, height: typeof h === 'number' ? h : prev.height }));
			}
		}
	}, [data?.width, data?.height, isResizing]);


	// Auto-select new sticky notes so they're immediately draggable
	useEffect(() => {
		if (isNewNote) {
			setIsSelected(true);
		}
	}, [isNewNote]);

	// Sync selection state with React Flow's selection prop
	useEffect(() => {
		const sel = !!selected;
		setIsSelected(sel);
		if (!sel) {
			// If this note lost selection, ensure editing state is off so its toolbar disappears
			setIsEditing(false);
		}
	}, [selected]);

	// When editing turns true (from any path), enforce exclusive selection of this note
	useEffect(() => {
		if (isEditing) {
			if ((window as any).__bulkFormatting) {
				return; // do not force exclusive selection during bulk formatting
			}
			setIsSelected(true);
			const selectEvent = new CustomEvent('selectNode', {
				detail: { nodeId: id }
			});
			window.dispatchEvent(selectEvent);
		}
	}, [isEditing, id]);

	const handleBold = () => execCommand('bold');
	const handleStrikethrough = () => execCommand('strikeThrough');
	const handleUnderline = () => execCommand('underline');

	const editorRef = useRef<HTMLDivElement>(null);
	const linkInputRef = useRef<HTMLInputElement>(null);
	const stickyNoteRef = useRef<HTMLDivElement>(null);
	const toolbarPointerDownRef = useRef(false);
	const mainContainerRef = useRef<HTMLDivElement>(null);

	// Keyboard shortcuts
	const handleKeyDown = useCallback((e: KeyboardEvent) => {
		if (!isEditing) return;

		const isMac = keyboardModifier === 'Cmd';
		const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

		if (cmdOrCtrl) {
			// Handle Ctrl+Shift combinations first
			if (e.shiftKey) {
				switch (e.key.toLowerCase()) {
					case 'x':
						e.preventDefault();
						handleStrikethrough();
						break;
				}
			} else {
				// Handle regular Ctrl combinations
				switch (e.key.toLowerCase()) {
					case 'b':
						e.preventDefault();
						handleBold();
						break;
					case 'u':
						e.preventDefault();
						handleUnderline();
						break;
					case 'k':
						e.preventDefault();
						handleLink();
						break;
					case 'c':
						// Only handle text copy if there's a selection within the editor
						const selection = window.getSelection();
						if (selection && selection.toString().length > 0 && editorRef.current && editorRef.current.contains(selection.anchorNode)) {
							e.preventDefault();
							handleCopy().catch(console.error);
						}
						// Otherwise, let the global handler copy the node
						break;
					case 'x':
						// Only handle text cut if there's a selection within the editor
						const selectionX = window.getSelection();
						if (selectionX && selectionX.toString().length > 0 && editorRef.current && editorRef.current.contains(selectionX.anchorNode)) {
							e.preventDefault();
							handleCut().catch(console.error);
						}
						// Otherwise, let the global handler cut the node
						break;
					case 'v':
						// Don't prevent default if link input is focused
						if (!(linkInputRef.current && document.activeElement === linkInputRef.current)) {
							e.preventDefault();
							handlePaste().catch(console.error);
						}
						break;
				case 'd':
					e.preventDefault();
					if (data.onDownloadNode) {
						data.onDownloadNode(id);
					}
					break;
				case 'backspace':
				case 'delete':
					// Only delete the note if not actively editing
					if (!isEditing) {
						e.preventDefault();
						handleDelete();
					}
					break;
				}
			}
		} else if (e.key === 'Delete' || e.key === 'Backspace') {
			// Handle delete/backspace without Ctrl
			if (editorRef.current) {
				const currentText = editorRef.current.innerText || '';
				const trimmedText = currentText.trim();

				// Only delete the sticky note if:
				// 1. The text is completely empty (no characters at all)
				// 2. OR the text only contains whitespace and we're about to delete the last character
				// 3. AND the user is NOT actively editing (to prevent accidental deletion during editing)
				if (trimmedText === '' && currentText.length <= 1 && !isEditing) {
					e.preventDefault();
					handleDelete();
				}
			}
		} else if (e.key === 'Escape') {
			// Close all menus and deselect on Escape
			e.preventDefault();
			closeAllMenus();
			setIsEditing(false);
			setIsSelected(false);
		}
	}, [isEditing]);

	useEffect(() => {
		document.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [handleKeyDown]);

	// Click outside to close menus and deselect
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			const target = event.target as Node;

			// Check if click is outside the sticky note
			if (stickyNoteRef.current && !stickyNoteRef.current.contains(target)) {
				// Also check if the click is on a menu element (Material-UI menus are rendered in portal)
				const isMenuElement = (target as Element).closest?.('[role="menu"], [role="menuitem"], .MuiMenu-root, .MuiPaper-root');

				if (!isMenuElement) {
					// Close all menus and deselect
					setIsEditing(false);
					setIsSelected(false);
					closeAllMenus();
				}
			}
		};

		// Use mousedown instead of click to catch all interactions
		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, []);

	useEffect(() => {
		if (editorRef.current) {
			const content = typeof data.content === 'string' ? data.content : '';
			// Only update if content has actually changed
			if (editorRef.current.innerText !== content) {
				// Use innerHTML to preserve formatting, but be careful with XSS
				// For now, we'll use innerText for safety, but this means we lose formatting
				// In a production app, you'd want to sanitize the HTML content
				editorRef.current.innerText = content;
			}
		}
	}, [data.content]);

	// Ensure links are clickable when content is loaded
	useEffect(() => {
		if (editorRef.current) {
			const links = editorRef.current.querySelectorAll('a');
			links.forEach(link => {
				// Ensure links have proper attributes
				if (!link.getAttribute('target')) {
					link.setAttribute('target', '_blank');
				}
				if (!link.getAttribute('rel')) {
					link.setAttribute('rel', 'noopener noreferrer');
				}
				// Fix URLs that might be missing protocol
				const href = link.getAttribute('href');
				if (href && !href.startsWith('http://') && !href.startsWith('https://') && !href.startsWith('mailto:') && !href.startsWith('tel:') && !href.startsWith('#')) {
					link.setAttribute('href', 'https://' + href);
				}
			});
		}
	}, [data.content]);

	useEffect(() => {
		if (editorRef.current) {
			const newFontSize = fontSize === 'Custom' && customFontSize
				? customFontSize + 'px'
				: fontSize !== 'Custom'
					? FONT_SIZES[fontSize]
					: FONT_SIZES['Small'];

			editorRef.current.style.fontSize = newFontSize;

			// Also apply to any existing content
			const allElements = editorRef.current.querySelectorAll('*');
			allElements.forEach(element => {
				(element as HTMLElement).style.fontSize = newFontSize;
			});
		}
	}, [fontSize, customFontSize]);

	// Reapply font size when content changes
	useEffect(() => {
		if (editorRef.current) {
			// Small delay to ensure content is loaded
			setTimeout(() => {
				const newFontSize = fontSize === 'Custom' && customFontSize
					? customFontSize + 'px'
					: fontSize !== 'Custom'
						? FONT_SIZES[fontSize]
						: FONT_SIZES['Small'];

				if (editorRef.current) {
					editorRef.current.style.fontSize = newFontSize;

					// Also apply to any existing content
					const allElements = editorRef.current.querySelectorAll('*');
					allElements.forEach(element => {
						(element as HTMLElement).style.fontSize = newFontSize;
					});
				}
			}, 10);
		}
	}, [data.content, fontSize, customFontSize]);

	// Sync font family from data changes (e.g., combined toolbar)
	useEffect(() => {
		if (!data?.fontFamily) return;
		const key = (['Sans-serif', 'Serif'] as Array<keyof typeof FONT_FAMILIES>).find(k => k === data.fontFamily);
		if (key) {
			setFontFamily(key);
			if (editorRef.current) {
				editorRef.current.style.fontFamily = FONT_FAMILIES[key];
			}
		}
	}, [data?.fontFamily]);

	// Sync font size from data changes (e.g., combined toolbar)
	useEffect(() => {
		const fs = data?.fontSize as string | undefined;
		if (!fs) return;
		// Match to one of the presets or use Custom
		const presetKey = (Object.keys(FONT_SIZES) as Array<keyof typeof FONT_SIZES>).find(k => FONT_SIZES[k] === fs);
		if (presetKey) {
			setFontSize(presetKey);
			setCustomFontSize(FONT_SIZES[presetKey].replace('px', ''));
		} else {
			const n = parseInt(fs, 10);
			if (!Number.isNaN(n)) {
				setFontSize('Custom' as any);
				setCustomFontSize(String(n));
			}
		}
	}, [data?.fontSize]);

	// Sync text style (bold/underline/strikethrough) from combined toolbar across notes
	useEffect(() => {
		const ts = data?.textStyle as { bold?: boolean; italic?: boolean; underline?: boolean; strikethrough?: boolean } | undefined;
		const el = editorRef.current;
		if (!el) return;
		const applyToTree = (root: HTMLElement, cb: (n: HTMLElement) => void) => {
			cb(root);
			root.querySelectorAll('*').forEach(node => cb(node as HTMLElement));
		};
		if (!ts) {
			applyToTree(el, (n) => {
				n.style.fontWeight = '400';
				n.style.fontStyle = 'normal';
				n.style.textDecoration = 'none';
			});
			return;
		}
		const decorations: string[] = [];
		if (ts.underline) decorations.push('underline');
		if (ts.strikethrough) decorations.push('line-through');
		const textDeco = decorations.join(' ') || 'none';
		applyToTree(el, (n) => {
			n.style.fontWeight = ts.bold ? '700' : '400';
			n.style.fontStyle = ts.italic ? 'italic' : 'normal';
			n.style.textDecoration = textDeco;
		});
	}, [data?.textStyle]);

	// Apply list formatting from combined toolbar
	useEffect(() => {
		if (!editorRef.current) return;
		const lt = data?.listType as 'bullet' | 'number' | 'none' | undefined;
		if (!lt) return;
		const el = editorRef.current;
		const escape = (s: string) => s
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;');
		const text = el.innerText.split(/\n+/).map(t => t.trim()).filter(Boolean);
		if (lt === 'none') {
			el.innerText = text.join('\n');
			return;
		}
		const items = text.map(t => `<li>${escape(t)}</li>`).join('');
		const html = lt === 'bullet' ? `<ul>${items}</ul>` : `<ol>${items}</ol>`;
		el.innerHTML = html;
	}, [data?.listType]);

	// Listen to bulk events for immediate feedback without waiting for ReactFlow updates
	useEffect(() => {
		const onBulkFormat = (e: any) => {
			const { ids, format } = e.detail || {};
			if (!ids || !ids.includes(id) || !editorRef.current) return;
			const el = editorRef.current as HTMLDivElement;
			const applyToTree = (root: HTMLElement, cb: (n: HTMLElement) => void) => {
				cb(root);
				root.querySelectorAll('*').forEach(node => cb(node as HTMLElement));
			};
			// 1) Apply CSS so it's visible even without selection
			if (format === 'bold') {
				const next = (el.style.fontWeight || '400') === '700' ? '400' : '700';
				applyToTree(el, (n) => { n.style.fontWeight = next; });
			}
			if (format === 'italic') {
				const next = (el.style.fontStyle || 'normal') === 'italic' ? 'normal' : 'italic';
				applyToTree(el, (n) => { n.style.fontStyle = next; });
			}
			if (format === 'underline') {
				const has = (el.style.textDecoration || '').includes('underline');
				const keep = (el.style.textDecoration || '').replace('underline', '').trim();
				const next = has ? (keep || 'none') : `${keep} underline`.trim();
				applyToTree(el, (n) => { n.style.textDecoration = next; });
			}
			if (format === 'strikethrough') {
				const has = (el.style.textDecoration || '').includes('line-through');
				const keep = (el.style.textDecoration || '').replace('line-through', '').trim();
				const next = has ? (keep || 'none') : `${keep} line-through`.trim();
				applyToTree(el, (n) => { n.style.textDecoration = next; });
			}
			// 2) Also execute native commands as if all text were selected (disabled to avoid focus/selection swings)
			/*
			const cmdMap: Record<string, string> = {
				bold: 'bold',
				italic: 'italic',
				underline: 'underline',
				strikethrough: 'strikeThrough',
			};
			const cmd = cmdMap[format as string];
			if (cmd) {
				try {
					const sel = window.getSelection();
					const saved: Range[] = [];
					if (sel) {
						for (let i = 0; i < sel.rangeCount; i++) saved.push(sel.getRangeAt(i).cloneRange());
					}
					const range = document.createRange();
					range.selectNodeContents(el);
					sel?.removeAllRanges();
					sel?.addRange(range);
					document.execCommand(cmd, false);
					sel?.removeAllRanges();
					saved.forEach(r => sel?.addRange(r));
				} catch {}
			}*/
		};
		const onBulkList = (e: any) => {
			const { ids, listType } = e.detail || {};
			if (!ids || !ids.includes(id) || !editorRef.current) return;
			const el = editorRef.current as HTMLDivElement;
			const escape = (s: string) => s
				.replace(/&/g, '&amp;')
				.replace(/</g, '&lt;')
				.replace(/>/g, '&gt;');
			const text = el.innerText.split(/\n+/).map(t => t.trim()).filter(Boolean);
			if (listType === 'none') {
				el.innerText = text.join('\n');
				return;
			}
			const items = text.map(t => `<li>${escape(t)}</li>`).join('');
			const html = listType === 'bullet' ? `<ul>${items}</ul>` : `<ol>${items}</ol>`;
			el.innerHTML = html;
		};
		window.addEventListener('stickyNoteBulkFormat', onBulkFormat as EventListener);
		window.addEventListener('stickyNoteBulkList', onBulkList as EventListener);
		return () => {
			window.removeEventListener('stickyNoteBulkFormat', onBulkFormat as EventListener);
			window.removeEventListener('stickyNoteBulkList', onBulkList as EventListener);
		};
	}, [id]);

	useEffect(() => {
		const handleSelectionChange = () => {
			checkBoldState();
			checkListType();
			setHasLinkSelected(isLinkSelected());
		};
		document.addEventListener('selectionchange', handleSelectionChange);
		return () => {
			document.removeEventListener('selectionchange', handleSelectionChange);
		};
	}, []);

	// Check which list type is active
	const checkListType = () => {
		if (editorRef.current) {
			const selection = window.getSelection();
			if (selection && selection.anchorNode && editorRef.current.contains(selection.anchorNode)) {
				if (document.queryCommandState('insertUnorderedList')) {
					setActiveListType('bullet');
				} else if (document.queryCommandState('insertOrderedList')) {
					setActiveListType('number');
				} else {
					setActiveListType('none');
				}
			} else {
				setActiveListType('none');
			}
		}
	};

	// Check if current selection is a link
	const isLinkSelected = () => {
		const selection = window.getSelection();
		if (selection && selection.rangeCount > 0) {
			const range = selection.getRangeAt(0);
			const linkElement = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
				? (range.commonAncestorContainer as Element).closest('a')
				: (range.commonAncestorContainer.parentElement?.closest('a'));
			return !!linkElement;
		}
		return false;
	};

	// --- Helpers ---
	const execCommand = (command: string, value?: string) => {
		if (editorRef.current) {
			editorRef.current.focus();
		}
		document.execCommand(command, false, value || '');
		checkBoldState(); // Update bold state after command
	};

	// Check if current selection is bold, strikethrough, or underline
	const checkBoldState = () => {
		if (editorRef.current) {
			const selection = window.getSelection();
			if (selection && selection.anchorNode && editorRef.current.contains(selection.anchorNode)) {
				setIsBold(document.queryCommandState('bold'));
				setIsStrikethrough(document.queryCommandState('strikeThrough'));
				setIsUnderline(document.queryCommandState('underline'));
			} else {
				setIsBold(false);
				setIsStrikethrough(false);
				setIsUnderline(false);
			}
		}
	};

	// Restore saved selection for link insertion
	const restoreSelection = () => {
		if (savedSelection) {
			const selection = window.getSelection();
			selection?.removeAllRanges();
			selection?.addRange(savedSelection);
		}
	};

	// Delete function
	const handleDelete = () => {
		if (data.onDelete) {
			data.onDelete(id);
		}
	};

	// Copy function
	const handleCopy = async () => {
		if (editorRef.current) {
			const selection = window.getSelection();
			let textToCopy = '';

			if (selection && selection.rangeCount > 0) {
				// Copy selected text
				textToCopy = selection.toString();
			} else {
				// Copy all text if nothing is selected
				textToCopy = editorRef.current.innerText;
			}

			if (textToCopy.trim() === '') {
				console.log('No text to copy');
				return;
			}

			try {
				await navigator.clipboard.writeText(textToCopy);
				console.log('Text copied to clipboard:', textToCopy);
				// Show success feedback (you could add a toast notification here)
			} catch (err) {
				console.error('Failed to copy text:', err);
				// Fallback for older browsers
				const textArea = document.createElement('textarea');
				textArea.value = textToCopy;
				textArea.style.position = 'fixed';
				textArea.style.opacity = '0';
				document.body.appendChild(textArea);
				textArea.select();
				document.execCommand('copy');
				document.body.removeChild(textArea);
				console.log('Text copied using fallback method');
			}
		}
	};

	// Cut function
	const handleCut = async () => {
		if (editorRef.current) {
			const selection = window.getSelection();
			if (selection && selection.rangeCount > 0) {
				const textToCut = selection.toString();
				if (textToCut.trim() === '') {
					console.log('No text to cut');
					return;
				}

				try {
					await navigator.clipboard.writeText(textToCut);
					// Remove the selected text
					selection.deleteFromDocument();
					console.log('Text cut to clipboard:', textToCut);
				} catch (err) {
					console.error('Failed to cut text:', err);
					// Fallback
					document.execCommand('cut');
				}
			} else {
				console.log('No text selected to cut');
			}
		}
	};

	// Paste function
	const handlePaste = async () => {
		// Don't handle paste if the link input is focused
		if (linkInputRef.current && document.activeElement === linkInputRef.current) {
			return; // Let the link input handle the paste
		}

		if (editorRef.current) {
			editorRef.current.focus();
			try {
				// Try to get both text and HTML from clipboard
				const clipboardItems = await navigator.clipboard.read();
				for (const clipboardItem of clipboardItems) {
					// Try to get HTML first, then text
					if (clipboardItem.types.includes('text/html')) {
						const htmlBlob = await clipboardItem.getType('text/html');
						const html = await htmlBlob.text();
						// Insert HTML content
						document.execCommand('insertHTML', false, html);
						return;
					} else if (clipboardItem.types.includes('text/plain')) {
						const textBlob = await clipboardItem.getType('text/plain');
						const text = await textBlob.text();
						// Insert text content
						document.execCommand('insertText', false, text);
						return;
					}
				}
			} catch (err) {
				console.error('Failed to paste content:', err);
				try {
					// Fallback to text-only
					const text = await navigator.clipboard.readText();
					document.execCommand('insertText', false, text);
				} catch (textErr) {
					console.error('Failed to paste text:', textErr);
					// Final fallback - let the browser handle paste
					document.execCommand('paste');
				}
			}
		}
	};

	// --- Toolbar Actions ---
	const handleListDropdown = (e: React.MouseEvent<HTMLElement>) => {
		setAnchorElList(e.currentTarget);
	};

	const handleListOption = (type: 'bullet' | 'number' | 'none' | 'task') => {
		closeAllMenus();
		if (type === 'bullet') {
			execCommand('insertUnorderedList');
		} else if (type === 'number') {
			execCommand('insertOrderedList');
		} else {
			// For 'none', remove any existing list formatting
			if (editorRef.current) {
				// Check if we're currently in a list
				const wasInList = document.queryCommandState('insertUnorderedList') || document.queryCommandState('insertOrderedList');

				if (wasInList) {
					// If we're in a list, toggle it off
					document.execCommand('insertUnorderedList', false);
					document.execCommand('insertOrderedList', false);
				} else {
					// If not in a list, ensure we're in a paragraph
					execCommand('formatBlock', 'p');
				}

				// Also try to remove any list containers that might exist
				const selection = window.getSelection();
				if (selection && selection.rangeCount > 0) {
					const listElements = editorRef.current.querySelectorAll('ul, ol');

					// Convert list elements to divs to remove list formatting
					listElements.forEach(list => {
						const div = document.createElement('div');
						div.innerHTML = list.innerHTML;
						list.parentNode?.replaceChild(div, list);
					});
				}
			}
		}
		// Update the list type state after the command
		setTimeout(() => {
			checkListType();
		}, 10);
	};

	const handleLink = () => {
		const selection = window.getSelection();
		if (selection && selection.rangeCount > 0) {
			setSavedSelection(selection.getRangeAt(0));
		}
		setShowLinkInput(true);
		setTimeout(() => {
			if (linkInputRef.current) linkInputRef.current.focus();
		}, 100);
	};

	const handleRemoveLink = () => {
		const selection = window.getSelection();
		if (selection && selection.rangeCount > 0) {
			const range = selection.getRangeAt(0);
			const linkElement = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
				? (range.commonAncestorContainer as Element).closest('a')
				: (range.commonAncestorContainer.parentElement?.closest('a'));

			if (linkElement) {
				// Replace the link with its text content
				const linkText = linkElement.textContent || '';
				linkElement.parentNode?.replaceChild(document.createTextNode(linkText), linkElement);
			} else {
				// Try to remove link using execCommand
				document.execCommand('unlink');
			}
		}
		closeAllMenus();
	};

	const handleToggleAuthorName = () => {
		setShowAuthorName(!showAuthorName);
		if (data.onAuthorNameToggle) {
			data.onAuthorNameToggle(id, !showAuthorName);
		}
		closeAllMenus();
	};

	const handleFontFamily = (family: keyof typeof FONT_FAMILIES) => {
		setFontFamily(family);
		setAnchorElFont(null);
		if (editorRef.current) {
			editorRef.current.style.fontFamily = FONT_FAMILIES[family];
		}
	};

	// Helper function to close all menus
	const closeAllMenus = () => {
		setShowColorPalette(false);
		setShowLinkInput(false);
		setAnchorElFont(null);
		setAnchorElSize(null);
		setAnchorElMore(null);
		setAnchorElList(null);
	};

	// Handle mouse events on the editor specifically
	const handleEditorMouseDown = (e: React.MouseEvent) => {
		// Always prevent dragging when clicking on the text editor area
		// This ensures that text editing takes precedence over dragging
		e.stopPropagation();
		// Don't prevent default - allow text selection to work normally
	};

	// Helper function to determine if dragging should be allowed
	const shouldAllowDrag = (target: HTMLElement) => {
		const editorElement = editorRef.current;
		const placeholderElement = document.querySelector('[data-placeholder="true"]');

		// Never allow drag if clicking on resize handles
		if (target.closest('[data-resize-handle]')) {
			return false;
		}

		// Never allow drag if clicking on editor or placeholder
		if (editorElement && editorElement.contains(target)) {
			return false;
		}

		if (placeholderElement && placeholderElement.contains(target)) {
			return false;
		}

		// Allow drag for all other areas
		return true;
	};

	// Smooth drag functionality - optimized with throttling
	const handleMouseMove = useCallback((e: React.MouseEvent) => {
		if (isResizing) return;

		const target = e.target as HTMLElement;
		const editorElement = editorRef.current;

		// Check if mouse is over the text editor area
		if (editorElement && editorElement.contains(target)) {
			setHoverArea('text');
		} else {
			setHoverArea('other');
		}
	}, [isResizing]);

	const handleDragStart = useCallback((e: React.MouseEvent) => {
		// Don't start drag if resizing
		if (isResizing) return;

		const target = e.target as HTMLElement;

		// Use helper function to determine if drag should be allowed
		if (!shouldAllowDrag(target)) {
			return; // Let text editing happen
		}

		// Remember if we were editing before drag started
		setWasEditingBeforeDrag(isEditing);

		// Immediately hide toolbar to prevent lag
		setForceHideToolbar(true);

		// Set dragging state for visual feedback
		setIsDragging(true);

		// Debug: Log that drag started
		console.log('Drag started for sticky note:', id);

		// Don't prevent default - let ReactFlow handle the dragging
		// ReactFlow will handle the actual position updates
	}, [isResizing, isEditing, id]);

	const handleDragEnd = useCallback(() => {
		// Clear any existing timeout
		if (dragEndTimeout) {
			clearTimeout(dragEndTimeout);
		}

		// Use a smaller delay for better responsiveness
		const timeout = setTimeout(() => {
			setIsDragging(false);
			setForceHideToolbar(false); // Allow toolbar to show again

			// Restore editing state if it was active before drag
			if (wasEditingBeforeDrag) {
				setIsEditing(true);
			}

			setWasEditingBeforeDrag(false);
		}, 16); // Reduced delay for better responsiveness

		setDragEndTimeout(timeout);
	}, [wasEditingBeforeDrag, dragEndTimeout]);

	// Add drag end listener
	useEffect(() => {
		if (isDragging) {
			document.addEventListener('mouseup', handleDragEnd);
			return () => {
				document.removeEventListener('mouseup', handleDragEnd);
			};
		}
	}, [isDragging, handleDragEnd]);

	// Cleanup timeout on unmount
	useEffect(() => {
		return () => {
			if (dragEndTimeout) {
				clearTimeout(dragEndTimeout);
			}
		};
	}, [dragEndTimeout]);

	// Track pointer down on toolbar or its menus/popovers so editor blur doesn't hide toolbar
	useEffect(() => {
		const onDocMouseDownCapture = (event: MouseEvent) => {
			const target = event.target as HTMLElement;
			const isToolbarOrMenu = !!(
				target.closest('[data-toolbar="true"]') ||
				target.closest('.MuiTooltip-popper') ||
				target.closest('.MuiMenu-root') ||
				target.closest('.MuiPaper-root') ||
				target.closest('.MuiMenuItem-root') ||
				target.closest('.MuiIconButton-root') ||
				target.closest('.MuiButtonBase-root')
			);
			if (isToolbarOrMenu) {
				toolbarPointerDownRef.current = true;
			}
		};
		const resetFlag = () => { toolbarPointerDownRef.current = false; };
		document.addEventListener('mousedown', onDocMouseDownCapture, { capture: true });
		document.addEventListener('mouseup', resetFlag, { capture: true });
		return () => {
			document.removeEventListener('mousedown', onDocMouseDownCapture, { capture: true } as any);
			document.removeEventListener('mouseup', resetFlag, { capture: true } as any);
		};
	}, []);

	const handleEditorClick = (e: React.MouseEvent) => {
		// Prevent parent click handling when clicking on editor
		e.stopPropagation();

		// If already in editing mode, just ensure focus
		if (isEditing) {
			if (editorRef.current) {
				editorRef.current.focus();
			}
			return;
		}

		// If already selected, enter edit mode immediately
		if (isSelected) {
			if (editorRef.current) {
				editorRef.current.focus();
			}
			setIsEditing(true);
			setIsSelected(true);
		} else {
			// First click: Just select the note, prevent editor focus
			e.preventDefault(); // Prevent default focus behavior
			if (editorRef.current) {
				editorRef.current.blur(); // Remove focus if it was focused
			}
			setIsSelected(true);
			setIsEditing(false);

			// Trigger ReactFlow node selection
			const selectEvent = new CustomEvent('selectNode', {
				detail: { nodeId: id }
			});
			window.dispatchEvent(selectEvent);
		}
	};

	// Handle drag handle click
	const handleDragHandleClick = (e: React.MouseEvent) => {
		e.stopPropagation();
		// This will allow the parent container to handle dragging
		setIsSelected(true);
	};

	// Resize handlers
	const handleResizeStart = (e: React.MouseEvent, handle: string) => {
		// Disable per-note resizing when this note is part of a multi-selection
		if (isPartOfMultiSelection) {
			return;
		}
		e.stopPropagation();
		e.preventDefault();

		// Clear any previous resize state from canvas tracking first
		try {
			const resizeEndEvent = new CustomEvent('stickyNoteResizeEnd', { detail: { nodeId: id } });
			window.dispatchEvent(resizeEndEvent);
		} catch { }

		setIsResizing(true);
		setResizeHandle(handle);
		setIsSelected(true);
		// Hide toolbar during resize and remember editing state
		setWasEditingBeforeDrag(isEditing);
		setForceHideToolbar(true);

		// Get current dimensions from the actual DOM element to ensure accuracy
		const currentRect = mainContainerRef.current?.getBoundingClientRect();
		const actualWidth = currentRect?.width || dimensions.width;
		const actualHeight = currentRect?.height || dimensions.height;

		// Store initial mouse position and dimensions
		const startX = e.clientX;
		const startY = e.clientY;
		const startWidth = actualWidth;
		const startHeight = actualHeight;
		const startLeft = stickyNoteRef.current?.offsetLeft || 0;
		const startTop = stickyNoteRef.current?.offsetTop || 0;

		// Store initial values for calculation
		(window as any).resizeStartData = {
			startX,
			startY,
			startWidth,
			startHeight,
			startLeft,
			startTop,
			handle
		};

		// Notify canvas about resize start with starting dimensions and handle
		try {
			const resizeStartEvent = new CustomEvent('stickyNoteResizeStart', {
				detail: { nodeId: id, width: startWidth, height: startHeight, handle }
			});
			window.dispatchEvent(resizeStartEvent);
		} catch { }
	};

	const handleResizeMove = useCallback((e: MouseEvent) => {
		if (!isResizing) return;

		const resizeData = (window as any).resizeStartData;
		if (!resizeData) return;
		const currentHandle = resizeData.handle as string;

		const minSize = 150;
		const maxSize = 500;

		const deltaX = e.clientX - resizeData.startX;
		const deltaY = e.clientY - resizeData.startY;

		let newWidth = resizeData.startWidth;
		let newHeight = resizeData.startHeight;

		// Calculate new dimensions based on handle
		switch (currentHandle) {
			case 'se': // Southeast (bottom-right)
				newWidth = Math.max(minSize, Math.min(maxSize, resizeData.startWidth + deltaX));
				newHeight = Math.max(minSize, Math.min(maxSize, resizeData.startHeight + deltaY));
				break;
			case 'sw': // Southwest (bottom-left)
				newWidth = Math.max(minSize, Math.min(maxSize, resizeData.startWidth - deltaX));
				newHeight = Math.max(minSize, Math.min(maxSize, resizeData.startHeight + deltaY));
				break;
			case 'ne': // Northeast (top-right)
				newWidth = Math.max(minSize, Math.min(maxSize, resizeData.startWidth + deltaX));
				newHeight = Math.max(minSize, Math.min(maxSize, resizeData.startHeight - deltaY));
				break;
			case 'nw': // Northwest (top-left)
				newWidth = Math.max(minSize, Math.min(maxSize, resizeData.startWidth - deltaX));
				newHeight = Math.max(minSize, Math.min(maxSize, resizeData.startHeight - deltaY));
				break;
		}

		// Apply size changes imperatively to avoid extra React renders during resize
		if (mainContainerRef.current) {
			mainContainerRef.current.style.width = `${newWidth}px`;
			mainContainerRef.current.style.height = `${newHeight}px`;
		}
		// Keep track of last size
		try {
			const data = (window as any).resizeStartData || {};
			data.lastWidth = newWidth;
			data.lastHeight = newHeight;
			(window as any).resizeStartData = data;
		} catch { }
		// Dispatch resize event immediately; Canvas will batch to next RAF
		try {
			const resizeEvent = new CustomEvent('stickyNoteResizing', {
				detail: {
					nodeId: id,
					width: newWidth,
					height: newHeight,
					handle: currentHandle
				}
			});
			window.dispatchEvent(resizeEvent);
		} catch { }
	}, [isResizing, id]);

	const handleResizeEnd = useCallback(() => {
		setIsResizing(false);
		setResizeHandle(null);
		// Commit final dimensions to state and clean up inline styles
		try {
			const data = (window as any).resizeStartData || {};
			const finalW = typeof data.lastWidth === 'number' ? data.lastWidth : dimensions.width;
			const finalH = typeof data.lastHeight === 'number' ? data.lastHeight : dimensions.height;
			setDimensions({ width: finalW, height: finalH });
			if (mainContainerRef.current) {
				mainContainerRef.current.style.width = '';
				mainContainerRef.current.style.height = '';
			}
		} catch { }
		// Clean up stored data
		delete (window as any).resizeStartData;
		// Restore toolbar visibility and editing state if needed
		setForceHideToolbar(false);
		if (wasEditingBeforeDrag) {
			setIsEditing(true);
		}
		setWasEditingBeforeDrag(false);
		// Notify that resizing has ended (canvas will finalize any state if needed)
		try {
			const resizeEndEvent = new CustomEvent('stickyNoteResizeEnd', { detail: { nodeId: id } });
			window.dispatchEvent(resizeEndEvent);
		} catch { }
	}, [wasEditingBeforeDrag, id]);

	// Add resize event listeners
	useEffect(() => {
		if (isResizing) {
			document.addEventListener('mousemove', handleResizeMove, { capture: true });
			document.addEventListener('mouseup', handleResizeEnd, { capture: true });
			return () => {
				document.removeEventListener('mousemove', handleResizeMove, { capture: true });
				document.removeEventListener('mouseup', handleResizeEnd, { capture: true });
			};
		}
	}, [isResizing, handleResizeMove, handleResizeEnd]);

	// Handle double-click for word selection
	const handleEditorDoubleClick = (e: React.MouseEvent) => {
		// Aggressively prevent all event propagation and default behavior
		e.stopPropagation();
		e.preventDefault();
		e.nativeEvent.stopPropagation();
		e.nativeEvent.preventDefault();
		e.nativeEvent.stopImmediatePropagation();

		if (editorRef.current) {
			editorRef.current.focus();

			// Get the clicked position
			const clickX = e.clientX;
			const clickY = e.clientY;

			// Use document.caretRangeFromPoint to get the position
			if (document.caretRangeFromPoint) {
				const range = document.caretRangeFromPoint(clickX, clickY);
				if (range) {
					const selection = window.getSelection();

					// Move to the start of the word
					range.setStart(range.startContainer, range.startOffset);

					// Find the end of the word by moving forward
					const text = range.startContainer.textContent || '';
					const startOffset = range.startOffset;

					// Find word boundaries
					let wordStart = startOffset;
					let wordEnd = startOffset;

					// Move backward to find word start
					while (wordStart > 0 && /\S/.test(text[wordStart - 1])) {
						wordStart--;
					}

					// Move forward to find word end
					while (wordEnd < text.length && /\S/.test(text[wordEnd])) {
						wordEnd++;
					}

					// Set the range to select the word
					range.setStart(range.startContainer, wordStart);
					range.setEnd(range.startContainer, wordEnd);

					// Apply the selection
					selection?.removeAllRanges();
					selection?.addRange(range);
				}
			} else {
				// Fallback for browsers that don't support caretRangeFromPoint
				// Let the browser handle word selection naturally
				const selection = window.getSelection();
				if (selection) {
					// Try to select the word at the current cursor position
					document.execCommand('selectWord');
				}
			}
		}
		// Only set editing state, don't change selection state to prevent zoom
		setIsEditing(true);
		// Don't call setIsSelected(true) here to prevent zoom behavior

		// Return false to further prevent event handling
		return false;
	};

	// Helper functions for resize handles
	const getResizeCursor = (handle: string) => {
		switch (handle) {
			case 'nw': return 'nw-resize';
			case 'ne': return 'ne-resize';
			case 'sw': return 'sw-resize';
			case 'se': return 'se-resize';
			default: return 'default';
		}
	};

	const getResizeHandlePosition = (handle: string) => {
		switch (handle) {
			case 'nw': return { top: -6, left: -6 };
			case 'ne': return { top: -6, right: -6 };
			case 'sw': return { bottom: -6, left: -6 };
			case 'se': return { bottom: -6, right: -6 };
			default: return {};
		}
	};

	// --- Color and style logic ---
	const noteColor = useMemo(() => data?.color || NOTE_COLORS[0], [data?.color]);
	const isLight = useMemo(() =>
		noteColor === '#FFFFFF' || noteColor === '#FBBF24' || noteColor === '#BEF264' ||
		noteColor === '#93C5FD' || noteColor === '#C4B5FD' || noteColor === '#86EFAC',
		[noteColor]
	);

	// --- Render ---
	const isEditorEmpty = editorRef.current ? editorRef.current.innerText.trim() === '' : (typeof data.content !== 'string' || data.content.trim() === '');
	const isCut = Boolean(data?.isCut);

	// Check if content is scrollable - memoized to prevent unnecessary recalculations
	const isScrollable = useMemo(() => {
		if (editorRef.current) {
			return editorRef.current.scrollHeight > editorRef.current.clientHeight;
		}
		return false;
	}, [data.content, fontSize, customFontSize, fontFamily]);

	// Check if any menu is open - memoized to prevent unnecessary recalculations
	const isAnyMenuOpen = useMemo(() =>
		Boolean(anchorElFont || anchorElSize || anchorElMore || anchorElList || showColorPalette || showLinkInput) && !isDragging,
		[anchorElFont, anchorElSize, anchorElMore, anchorElList, showColorPalette, showLinkInput, isDragging]
	);

	// Check if this sticky note is part of a multi-selection
	const isPartOfMultiSelection = useMemo(() => {
		// Use the prop if available, otherwise fall back to DOM detection
		if (isMultiSelection !== undefined) {
			const result = isMultiSelection && selected;
			return result;
		}

		if (!selected) return false;

		// Count other selected sticky notes using ReactFlow's selection state
		const allStickyNotes = document.querySelectorAll('[data-id*="sticky-"]');
		let selectedStickyCount = 0;

		allStickyNotes.forEach(note => {
			// Check both class and data-selected attribute
			if (note.classList.contains('selected') || note.getAttribute('data-selected') === 'true') {
				selectedStickyCount++;
			}
		});

		return selectedStickyCount >= 2;
	}, [selected, isMultiSelection, id]);


	// Clear any stale resize state when transitioning from multi-selection to individual
	useEffect(() => {
		if (!isPartOfMultiSelection && !selected) {
			// Clean up any stale resize state and notify canvas just in case
			try {
				const resizeEndEvent = new CustomEvent('stickyNoteResizeEnd', { detail: { nodeId: id } });
				window.dispatchEvent(resizeEndEvent);
			} catch { }
			// Reset internal resize state
			setIsResizing(false);
			setResizeHandle(null);
			// Clean up any stored resize data
			delete (window as any).resizeStartData;
		}
	}, [isPartOfMultiSelection, selected, id]);

	// Memoize toolbar visibility to prevent unnecessary re-renders
	// Show toolbar only when this note is selected (mirrors Figma Jam behavior);
	// hide during dragging/resizing/multi-selection or when force-hidden
	const shouldShowToolbar = useMemo(() => {
		return isSelected && !isDragging && !isResizing && !isPartOfMultiSelection && !forceHideToolbar;
	}, [isSelected, isDragging, isResizing, isPartOfMultiSelection, forceHideToolbar]);

	// Memoize toolbar styles to prevent unnecessary re-renders
	const toolbarStyles = useMemo(() => ({
		position: 'absolute' as const,
		top: -60,
		left: '50%',
		display: 'flex',
		alignItems: 'center',
		gap: 1,
		p: 0.5,
		bgcolor: '#fff',
		border: '1px solid #e0e0e0',
		borderRadius: '10px',
		background: '#FFF',
		zIndex: 15,
		boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
		minWidth: 'fit-content',
		maxWidth: '90%',
		opacity: shouldShowToolbar ? 1 : 0,
		transform: shouldShowToolbar ? 'translateX(-50%) translateY(0)' : 'translateX(-50%) translateY(-10px)',
		transition: isDragging || isResizing || forceHideToolbar ? 'none' : 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
	}), [shouldShowToolbar, isDragging, isResizing, forceHideToolbar]);

	// Memoize main container styles for better performance
	const mainContainerStyles = useMemo(() => ({
		p: 3,
		height: dimensions.height,
		width: dimensions.width,
		bgcolor: noteColor,
		display: 'flex',
		flexDirection: 'column' as const,
		justifyContent: 'flex-start',
		margin: 'auto',
		borderRadius: 2,
		boxShadow: '0px 6px 24px rgba(110, 110, 110, 0.12)',
		position: 'relative' as const,
		border: isCut ? `2px dashed ${isLight ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.8)'}` : 'none',
		// Ensure selected state is clearly visible with a green outline matching canvas selection
		outline: isSelected && !isResizing ? '2px solid #5DCCBF' : 'none',
		outlineOffset: 0,
		transform: 'scale(1)',
		'&:hover': {
			transform: 'scale(1)',
			boxShadow: 'none',
		},
		overflow: 'visible' as const,
		cursor: isDragging ? 'grabbing' :
			hoverArea === 'text' ? 'text' :
				(isSelected && hoverArea === 'other') ? 'move' : 'default',
		transition: isDragging ? 'none' : (isResizing ? 'none' : 'none'),
		willChange: isDragging || isResizing ? 'width, height, transform' : 'auto',
		opacity: isCut ? 0.6 : 1,
	}), [dimensions, noteColor, isSelected, isDragging, hoverArea, isResizing]);


	return (
		<Box ref={stickyNoteRef} className={`${isDragging ? 'sticky-note-dragging' : ''} ${isResizing ? 'sticky-note-resizing' : ''}`.trim()}>
			{/* Background overlay when menus are open */}
			{isAnyMenuOpen && (
				<Box
					sx={{
						position: 'fixed',
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						zIndex: 1000,
						backgroundColor: 'rgba(0, 0, 0, 0.1)',
						pointerEvents: 'none',
					}}
				/>
			)}
			{/* Toolbar - positioned outside to avoid affecting layout */}
			{shouldShowToolbar && (
				<Box
					data-toolbar="true"
					onMouseDown={(e) => { toolbarPointerDownRef.current = true; e.stopPropagation(); }}
					sx={toolbarStyles}
				>
					{/* Color indicator */}
					<Box sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
						<Tooltip title="Change color">
							<ButtonBase
								onClick={(e) => {
									e.stopPropagation();
									setShowColorPalette((v) => !v);
								}}
								onMouseDown={(e) => e.stopPropagation()}
								sx={{
									display: 'flex',
									alignItems: 'center',
									borderRadius: '6px',
									p: 0.5,
									transition: 'all 0.2s ease',
									'&:hover': {
										backgroundColor: '#F3F4F6',
										transform: 'scale(1.05)',
									}
								}}
							>
								<Box
									sx={{
										width: 24,
										height: 24,
										bgcolor: noteColor,
										borderRadius: 1,
									}}
								/>
								<KeyboardArrowDown
									fontSize="small"
									sx={{
										ml: 0.5,
										color: '#888',
										transform: showColorPalette ? 'rotate(180deg)' : 'rotate(0deg)',
									}}
								/>
							</ButtonBase>
						</Tooltip>
						{showColorPalette && (
							<ClickAwayListener onClickAway={() => setShowColorPalette(false)}>
								<Paper
									elevation={2}
									sx={{
										position: 'absolute',
										left: -86,
										bottom: 'calc(100% + 22px)',
										zIndex: 10,
										p: 1,
										borderRadius: 2,
										display: 'flex',
										flexDirection: 'row',
										alignItems: 'center',
										gap: 1,
										background: '#fff',
									}}
								>
									{NOTE_COLORS.map((c) => (
										<IconButton
											key={c}
											sx={{
												width: 28,
												height: 28,
												bgcolor: c,
												border: noteColor === c
													? '2px solid rgba(0,0,0,0.12)'
													: (c === '#FFFFFF' ? '1.5px solid #e0e0e0' : '1.5px solid rgba(0,0,0,0.12)'),
												transition: 'transform 0.15s, box-shadow 0.15s, border 0.15s',
												'&:hover': {
													transform: 'scale(1.12)',
													backgroundColor: c + ' !important',
													// boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
													border: '2.5px solid rgba(0,0,0,0.12)',
													zIndex: 2,
												},
												borderRadius: 0,
												position: 'relative',
												display: 'flex',
												alignItems: 'center',
												justifyContent: 'center',
											}}
											onClick={(e) => {
												e.stopPropagation();
												closeAllMenus();
												if (data.onColorChange) {
													data.onColorChange(id, c);
												}
											}}
											onMouseDown={(e) => e.stopPropagation()}
										>
											{noteColor === c && (
												<Check
													sx={{
														fontSize: 16,
														color: c === '#FFFFFF' || c === '#FBBF24' || c === '#BEF264' || c === '#93C5FD' || c === '#C4B5FD' || c === "#86EFAC"
															? '#000'
															: '#fff',
														position: 'absolute',
														zIndex: 2,
													}}
												/>
											)}
										</IconButton>
									))}
								</Paper>
							</ClickAwayListener>
						)}
					</Box>
					<Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
					{/* Font Family Dropdown */}
					<Box>
						<IconButton
							size="small"
							onClick={(e) => {
								e.stopPropagation();
								setAnchorElFont(e.currentTarget);
							}}
							onMouseDown={(e) => e.stopPropagation()}
							sx={{
								px: 1,
								borderRadius: '6px',
								transition: 'all 0.2s ease',
								'&:hover': {
									borderRadius: "6px",
									backgroundColor: '#F3F4F6',
									transform: 'scale(1.05)',
								},
							}}
						>
							<Typography variant="body2" sx={{ mr: 0.5, fontWeight: 500, color: '#000000' }}>Aa</Typography>
							<KeyboardArrowDown fontSize="small" />
						</IconButton>
						<Menu
							anchorEl={anchorElFont}
							open={Boolean(anchorElFont)}
							onClose={() => setAnchorElFont(null)}
							onClick={(e) => e.stopPropagation()}
							PaperProps={{ sx: { minWidth: 135, mt: 1.5 } }}
							anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
							transformOrigin={{ vertical: 'top', horizontal: 'left' }}
						>
							{Object.keys(FONT_FAMILIES).map((family) => {
								// User-friendly labels
								const label = family === 'Sans-serif' ? 'Sans Serif' : 'Sans';
								return (
									<MenuItem
										key={family}
										onClick={() => handleFontFamily(family as keyof typeof FONT_FAMILIES)}
										sx={{
											display: 'flex',
											flexDirection: 'row',
											alignItems: 'center',
											justifyContent: 'space-between',
											minWidth: 135,
											width: '165px',
											gap: 1,
										}}
									>
										<Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
											<span style={{ fontSize: 14, marginRight: 2 }}>Aa</span>
											<span style={{ fontSize: 14, marginRight: 2 }}>-</span>
											<span style={{ fontSize: 14 }}>{label}</span>
										</Box>
										{fontFamily === family && (
											<Check sx={{ color: '#000000', fontSize: 20, ml: 2 }} />
										)}
									</MenuItem>
								);
							})}
						</Menu>
					</Box>
					<Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
					{/* Font Size Dropdown */}
					<Box>
						<IconButton
							size="small"
							onClick={(e) => {
								e.stopPropagation();
								setAnchorElSize(e.currentTarget);
							}}
							onMouseDown={(e) => e.stopPropagation()}
							sx={{
								px: 1,
								borderRadius: '6px',
								transition: 'all 0.2s ease',
								'&:hover': {
									borderRadius: "6px",
									backgroundColor: '#F3F4F6',
									transform: 'scale(1.05)',
								},
							}}
						>
							<Typography variant="body2" sx={{ mr: 0.5, color: '#000000', fontWeight: 500 }}>{fontSize === 'Custom' ? customFontSize + 'px' : fontSize}</Typography>
							<KeyboardArrowDown fontSize="small" />
						</IconButton>
						<Menu
							anchorEl={anchorElSize}
							open={Boolean(anchorElSize)}
							onClose={() => setAnchorElSize(null)}
							onClick={(e) => e.stopPropagation()}
							PaperProps={{ sx: { minWidth: 127, width: '127px', mt: 2.5 } }}
							anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
							transformOrigin={{ vertical: 'top', horizontal: 'left' }}
						>
							{Object.keys(FONT_SIZES).map((size) => (
								<MenuItem
									key={size}
									selected={fontSize === size}
									onClick={() => {
										setFontSize(size as keyof typeof FONT_SIZES);
										setCustomFontSize(FONT_SIZES[size as keyof typeof FONT_SIZES].replace('px', ''));
										closeAllMenus();
									}}
									sx={{ fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '127px' }}
								>
									{size}
									{fontSize === size && (
										<Check sx={{ color: '#000000', fontSize: 20 }} />
									)}
								</MenuItem>
							))}
							{/* Custom px input under Large */}
							<Box sx={{ display: 'flex', alignItems: 'center', px: 1, py: 1, gap: 1 }}>
								<Box sx={{ position: 'relative' }}>
									<TextField
										value={customFontSize}
										onChange={e => {
											const val = e.target.value.replace(/[^0-9]/g, '');
											setCustomFontSize(val);
										}}
										onBlur={() => {
											if (customFontSize) {
												setFontSize('Custom' as any);
												closeAllMenus();
											}
										}}
										onKeyDown={e => {
											if (e.key === 'Enter' && customFontSize) {
												setFontSize('Custom' as any);
												closeAllMenus();
											}
										}}
										placeholder="16"
										variant="outlined"
										size="small"
										inputProps={{
											style: {
												width: '90px',
												textAlign: 'left',
												fontSize: 12,
												color: '#000000',
												fontWeight: 500,
												padding: '8px',
												border: 'none',
												outline: 'none',
											}
										}}
										sx={{
											'& .MuiOutlinedInput-root': {
												borderRadius: '8px',
												border: '1px solid #747D8C',
												background: '#fff',
												boxShadow: 'none',
												'&:hover': {
													borderColor: '#000000',
												},
												'&.Mui-focused': {
													borderColor: '#000000',
													boxShadow: '0 0 0 2px rgba(0, 0, 0, 0.1)',
												},
												'& fieldset': {
													border: 'none',
												}
											}
										}}
									/>
									<Typography
										sx={{
											position: 'absolute',
											right: 8,
											top: '50%',
											transform: 'translateY(-50%)',
											fontSize: 12,
											fontWeight: 400,
											color: '#9CA3AF',
											pointerEvents: 'none',
											userSelect: 'none'
										}}
									>
										px
									</Typography>
								</Box>
							</Box>
						</Menu>
					</Box>
					<Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
					{/* Formatting buttons */}
					<FormattingButton
						title={`Bold (${keyboardModifier}+B)`}
						selected={isBold}
						onClick={handleBold}
						Icon={FormatBold}
					/>
					<FormattingButton
						title={`Strikethrough (${keyboardModifier}+Shift+X)`}
						selected={isStrikethrough}
						onClick={handleStrikethrough}
						Icon={StrikethroughS}
					/>
					<FormattingButton
						title={`Underline (${keyboardModifier}+U)`}
						selected={isUnderline}
						onClick={handleUnderline}
						Icon={FormatUnderlined}
					/>
					{/* Link/Unlink Button - Shows Link icon when no link selected, LinkOff when link is selected */}
					<Tooltip title={hasLinkSelected ? "Remove Link" : `Insert Link (${keyboardModifier}+K)`}>
						<IconButton
							size="small"
							onClick={(e) => {
								e.stopPropagation();
								if (hasLinkSelected) {
									handleRemoveLink();
								} else {
									handleLink();
								}
							}}
							onMouseDown={(e) => e.stopPropagation()}
							sx={{
								borderRadius: '6px',
								transition: 'all 0.2s ease',
								backgroundColor: hasLinkSelected ? '#EDE9FE' : 'transparent',
								color: hasLinkSelected ? '#4B2996' : 'rgba(0,0,0,0.6)',
								'&:hover': {
									borderRadius: "6px",
									backgroundColor: hasLinkSelected ? '#DDD6FE' : '#F3F4F6',
									transform: 'scale(1.05)',
								},
							}}
						>
							{hasLinkSelected ? <LinkOff fontSize="small" /> : <Link fontSize="small" />}
						</IconButton>
					</Tooltip>
					{/* List Dropdown */}
					<Tooltip title="List Options">
						<IconButton
							size="small"
							onClick={(e) => {
								e.stopPropagation();
								handleListDropdown(e);
							}}
							onMouseDown={(e) => e.stopPropagation()}
							sx={{
								borderRadius: '6px',
								transition: 'all 0.2s ease',
								'&:hover': {
									borderRadius: "6px",
									backgroundColor: '#F3F4F6',
									transform: 'scale(1.05)',
								},
							}}
						>
							<FormatListBulleted fontSize="small" />
						</IconButton>
					</Tooltip>
					<Menu
						anchorEl={anchorElList}
						open={Boolean(anchorElList)}
						onClose={() => setAnchorElList(null)}
						onClick={(e) => e.stopPropagation()}
						PaperProps={{ sx: { minWidth: 180, mt: 2.5 } }}
						anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
						transformOrigin={{ vertical: 'top', horizontal: 'left' }}
					>
						<MenuItem
							selected={activeListType === 'bullet'}
							onClick={() => handleListOption('bullet')}
						>
							<FormatListBulleted fontSize="small" style={{ marginRight: 8 }} /> With Bullet
							{activeListType === 'bullet' && <Check sx={{ ml: 'auto', color: '#000000' }} />}
						</MenuItem>
						<MenuItem
							selected={activeListType === 'number'}
							onClick={() => handleListOption('number')}
						>
							<FormatListNumbered fontSize="small" style={{ marginRight: 8 }} /> With No. Bullet
							{activeListType === 'number' && <Check sx={{ ml: 'auto', color: '#000000' }} />}
						</MenuItem>
						<MenuItem
							selected={activeListType === 'none'}
							onClick={() => handleListOption('none')}
						>
							<span style={{ width: 24, display: 'inline-block', marginRight: 8 }}>—</span> No List
							{activeListType === 'none' && <Check sx={{ ml: 'auto', color: '#000000' }} />}
						</MenuItem>
					</Menu>
					<Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
					{/* Show/Hide Author Button */}
					<Tooltip title={showAuthorName ? "Hide Author" : "Show Author"}>
						<IconButton
							size="small"
							onClick={(e) => {
								e.stopPropagation();
								handleToggleAuthorName();
							}}
							onMouseDown={(e) => e.stopPropagation()}
							sx={{
								color: 'rgba(0,0,0,0.6)',
								backgroundColor: 'transparent',
								boxShadow: 'none',
								border: 'none',
								borderRadius: '6px',
								transition: 'all 0.2s ease',
								'&:hover': {
									borderRadius: "6px",
									backgroundColor: '#F3F4F6',
									color: 'rgba(0,0,0,0.87)',
									transform: 'scale(1.05)',
								},
							}}
						>
							<i className="ri-user-heart-line"></i>
						</IconButton>
					</Tooltip>
					{/* More Options Menu */}
					<IconButton
						size="small"
						onClick={(e) => {
							e.stopPropagation();
							setAnchorElMore(e.currentTarget);
						}}
						onMouseDown={(e) => e.stopPropagation()}
						sx={{
							borderRadius: '6px',
							transition: 'all 0.2s ease',
							'&:hover': {
								borderRadius: "6px",
								backgroundColor: '#F3F4F6',
								transform: 'scale(1.05)',
							},
						}}
					>
						<MoreVert fontSize="small" />
					</IconButton>
					<Menu
						anchorEl={anchorElMore}
						open={Boolean(anchorElMore)}
						onClose={() => setAnchorElMore(null)}
						onClick={(e) => e.stopPropagation()}
						PaperProps={{ sx: { minWidth: 180, mt: -2, ml: 3 } }}
						anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
						transformOrigin={{ vertical: 'top', horizontal: 'left' }}
					>
						<MenuItem onClick={() => {
							setAnchorElMore(null);
							// Call the node copy handler if available
							if (data.onCopyNode) {
								data.onCopyNode(id);
							}
						}} sx={{ display: 'flex', justifyContent: 'space-between', minWidth: 180 }}>
							<span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Copy</span>
							<span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+C</span>
						</MenuItem>
						<MenuItem onClick={() => {
							setAnchorElMore(null);
							// Call the node cut handler if available
							if (data.onCutNode) {
								data.onCutNode(id);
							}
						}} sx={{ display: 'flex', justifyContent: 'space-between' }}>
							<span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Cut</span>
							<span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+X</span>
						</MenuItem>
						<MenuItem onClick={() => {
							setAnchorElMore(null);
							// Prefer node-level paste if handler provided; fallback to editor paste
							if (data.onPasteAtNode) {
								data.onPasteAtNode(id);
							} else {
								handlePaste().catch(console.error);
							}
						}} sx={{ display: 'flex', justifyContent: 'space-between' }}>
							<span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Paste</span>
							<span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+V</span>
						</MenuItem>
						<MenuItem onClick={() => {
							setAnchorElMore(null);
							handleDelete();
						}} sx={{ display: 'flex', justifyContent: 'space-between' }}>
							<span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Delete</span>
							<span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>Delete</span>
						</MenuItem>
						<Divider />
						<MenuItem onClick={() => {
							console.log('Download menu item clicked! Node ID:', id);
							console.log('Download handler available:', !!data.onDownloadNode);
							setAnchorElMore(null);
							if (data.onDownloadNode) {
								console.log('Calling download handler...');
								data.onDownloadNode(id);
							} else {
								console.error('Download handler not found in data:', Object.keys(data));
							}
						}} sx={{ display: 'flex', justifyContent: 'space-between' }}>
							<span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 90 }}>Download</span>
							<span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+D</span>
						</MenuItem>
						<MenuItem onClick={() => {
							setAnchorElMore(null);
							if (data.onAddCommentAtNode) {
								data.onAddCommentAtNode(id);
							} else {
								console.log('onAddCommentAtNode callback not found in data');
							}
						}} sx={{ display: 'flex', justifyContent: 'space-between' }}>
							<span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 90 }}>Add comment</span>
							<span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+M</span>
						</MenuItem>
					</Menu>
				</Box>
			)}
			<Box sx={{ position: 'relative', overflow: 'visible' }}>
				{/* Floating Insert Link UI */}
				{showLinkInput && (
					<ClickAwayListener onClickAway={() => setShowLinkInput(false)}>
						<Paper
							elevation={3}
							sx={{
								position: 'absolute',
								top: -64,
								left: '50%',
								transform: 'translateX(-50%)',
								zIndex: 20,
								px: 2,
								py: 1.5,
								borderRadius: 2,
								minWidth: 320,
								display: 'flex',
								alignItems: 'center',
								boxShadow: '0 2px 12px rgba(0,0,0,0.10)',
							}}
						>
							<InputBase
								inputRef={linkInputRef}
								value={linkValue}
								onChange={e => setLinkValue(e.target.value)}
								onPaste={async (e) => {
									// Handle paste specifically for the link input
									e.stopPropagation();
									try {
										const clipboardData = e.clipboardData || (window as any).clipboardData;
										const pastedText = clipboardData.getData('text/plain');
										if (pastedText) {
											setLinkValue(pastedText);
										}
									} catch (err) {
										console.error('Failed to handle paste in link input:', err);
									}
								}}
								onKeyDown={e => {
									if (e.key === 'Enter' && linkValue) {
										setShowLinkInput(false);
										setTimeout(() => {
											restoreSelection();
											// Ensure URL has proper protocol
											let formattedUrl = linkValue.trim();
											if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://') && !formattedUrl.startsWith('mailto:') && !formattedUrl.startsWith('tel:')) {
												formattedUrl = 'https://' + formattedUrl;
											}
											// Create link with proper attributes
											const linkHTML = `<a href="${formattedUrl}" target="_blank" rel="noopener noreferrer">${window.getSelection()?.toString() || linkValue}</a>`;
											document.execCommand('insertHTML', false, linkHTML);
											setLinkValue('');
										}, 0);
									} else if (e.key === 'Escape') {
										setShowLinkInput(false);
										setLinkValue('');
									}
								}}
								onBlur={() => {
									setShowLinkInput(false);
									setLinkValue('');
								}}
								placeholder="Enter or paste link"
								sx={{
									flex: 1,
									fontSize: 18,
									px: 1,
									background: '#FAFAFA',
									borderRadius: 1,
									border: 'none',
									outline: 'none',
									'::placeholder': {
										color: '#BDBDBD',
										opacity: 1,
										fontWeight: 400,
									},
								}}
							/>
						</Paper>
					</ClickAwayListener>
				)}
				{/* Note Content Area */}
				<Box
					data-is-resizing={isResizing}
					ref={mainContainerRef}
					sx={mainContainerStyles}
					onMouseMove={handleMouseMove}
					onMouseLeave={() => setHoverArea(null)}
					onDoubleClick={(e) => {
						// Prevent double-click from bubbling up to ReactFlow
						e.stopPropagation();
						e.preventDefault();
						e.nativeEvent.stopPropagation();
						e.nativeEvent.preventDefault();
						e.nativeEvent.stopImmediatePropagation();
					}}
					onClick={(e) => {
						// Only handle click if it's not on the editor or placeholder
						if (e.target === e.currentTarget) {
							// Don't trigger edit mode if we're resizing
							if (isResizing) {
								return;
							}

							// For multi-selection with Shift key, don't prevent propagation
							if (e.nativeEvent.shiftKey) {
								// Let ReactFlow handle the multi-selection
								// Just focus the editor if it's not already focused
								if (editorRef.current && document.activeElement !== editorRef.current) {
									editorRef.current.focus();
								}
								return;
							}

							// If already in editing mode, just ensure focus
							if (isEditing) {
								if (editorRef.current) {
									editorRef.current.focus();
								}
								return;
							}

							// If already selected, enter edit mode
							if (isSelected) {
								if (editorRef.current) {
									editorRef.current.focus();
									// Place cursor at the end of text
									const range = document.createRange();
									const selection = window.getSelection();
									range.selectNodeContents(editorRef.current);
									range.collapse(false);
									selection?.removeAllRanges();
									selection?.addRange(range);
								}
								setIsEditing(true);
								setIsSelected(true);
							} else {
								// First click: Just select, prevent editor focus
								if (editorRef.current) {
									editorRef.current.blur();
								}
								setIsSelected(true);
								setIsEditing(false);

								const selectEvent = new CustomEvent('selectNode', {
									detail: { nodeId: id }
								});
								window.dispatchEvent(selectEvent);
							}
						}
					}}
					onMouseDown={(e) => {
						const target = e.target as HTMLElement;

						// Check if clicking on a resize handle - don't allow dragging
						if (target.closest('[data-resize-handle]')) {
							return; // Let resize happen
						}

						// Use helper function to determine if drag should be allowed
						if (!shouldAllowDrag(target)) {
							return; // Let text editing happen
						}

						// Let ReactFlow handle the dragging for other areas
						handleDragStart(e);
					}}
				>
					{/* Drag Handle */}
					{!isEditing && !isDragging && <Box
						sx={{
							position: 'absolute',
							top: 8,
							right: 8,
							zIndex: 10,
							cursor: 'grab',
							opacity: isSelected ? 1 : 0,
							transform: isSelected ? 'scale(1)' : 'scale(0.8)',
							transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
							'&:hover': {
								opacity: 1,
								transform: 'scale(1.1)',
							},
							'&:active': {
								cursor: 'grabbing',
								transform: 'scale(0.95)',
							},
						}}
						onClick={handleDragHandleClick}
						onMouseDown={(e) => {
							e.stopPropagation(); // Prevent event bubbling to parent
							setHoverArea('other');
							setIsSelected(true);
							// Let ReactFlow handle the dragging
							// Don't prevent default behavior
						}}
						onMouseMove={(e) => {
							setHoverArea('other');
							e.stopPropagation();
						}}
					>
						<DragIndicator
							sx={{
								color: isLight ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.8)',
								fontSize: 20
							}}
						/>
					</Box>}

					{/* Resize Handles - Only show when selected and not dragging */}
					{isSelected && !isDragging && !isPartOfMultiSelection && (
						<>
							{/* Corner handles */}
							{['nw', 'ne', 'sw', 'se'].map((handle) => {
								const position = getResizeHandlePosition(handle);
								return (
									<Box
										key={handle}
										data-resize-handle={handle}
										className="nodrag nopan" // Prevent ReactFlow from capturing events
										onMouseDown={(e) => {
											e.preventDefault();
											e.stopPropagation();
											e.nativeEvent.stopImmediatePropagation();
											handleResizeStart(e, handle);
										}}
										onMouseUp={(e) => {
											e.preventDefault();
											e.stopPropagation();
											e.nativeEvent.stopImmediatePropagation();
										}}
										onClick={(e) => {
											e.preventDefault();
											e.stopPropagation();
											e.nativeEvent.stopImmediatePropagation();
										}}
										sx={{
											position: 'absolute',
											width: 12,
											height: 12,
											backgroundColor: '#FFFFFF',
											border: '2px solid #5DCCBF',
											borderRadius: '2px',
											cursor: getResizeCursor(handle),
											zIndex: 20,
											top: position.top,
											left: position.left,
											right: position.right,
											bottom: position.bottom,
											opacity: 1, // Always show when selected (parent condition handles visibility)
											transform: 'scale(1)',
											transition: 'none',
											boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)', // Add shadow for visibility
											pointerEvents: 'auto', // Ensure handles are always interactive
											'&:hover': {
												backgroundColor: '#FFFFFF',
												transform: 'scale(1)',
												boxShadow: 'none',
											},
										}}
									/>
								);
							})}
						</>
					)}
					{/* Absolutely positioned placeholder */}
					{isEditorEmpty && (
						<Box
							data-placeholder="true"
							onClick={e => {
								// For multi-selection with Shift key, don't prevent propagation
								if (e.nativeEvent.shiftKey) {
									// Let ReactFlow handle the multi-selection
									return;
								}

								e.stopPropagation();
								e.preventDefault();

								// If already in editing mode, just ensure focus
								if (isEditing) {
									if (editorRef.current) {
										editorRef.current.focus();
									}
									return;
								}

								// If already selected, enter edit mode
								if (isSelected) {
									if (editorRef.current) {
										editorRef.current.focus();
										// Place cursor at the beginning
										const range = document.createRange();
										const selection = window.getSelection();
										range.setStart(editorRef.current, 0);
										range.collapse(true);
										selection?.removeAllRanges();
										selection?.addRange(range);
									}
									setIsEditing(true);
									setIsSelected(true);
								} else {
									// First click: Just select, prevent editor focus
									if (editorRef.current) {
										editorRef.current.blur();
									}
									setIsSelected(true);
									setIsEditing(false);

									const selectEvent = new CustomEvent('selectNode', {
										detail: { nodeId: id }
									});
									window.dispatchEvent(selectEvent);
								}
							}}
							onMouseMove={(e) => {
								setHoverArea('text');
								e.stopPropagation();
							}}
							sx={{
								position: 'absolute',
								top: 24,
								left: 24,
								right: 24,
								color: isLight ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.5)',
								fontWeight: 400,
								fontSize: 14,
								pointerEvents: 'auto',
								zIndex: 2,
								userSelect: 'none',
								cursor: 'text',
							}}
						>
							Type anything @mention anyone
						</Box>
					)}
					<Box
						ref={editorRef}
						contentEditable
						tabIndex={0}
						suppressContentEditableWarning={true}
						onClick={(e) => {
							// Handle link clicks first
							const target = e.target as HTMLElement;
							if (target.tagName === 'A') {
								e.preventDefault();
								e.stopPropagation();
								const href = target.getAttribute('href');
								if (href) {
									window.open(href, '_blank', 'noopener,noreferrer');
								}
								return;
							}

							// Always treat editor click as entering edit mode; prevent propagation to avoid drag/multi-select
							e.stopPropagation();

							// Handle regular editor clicks
							handleEditorClick(e);
						}}
						onMouseDown={handleEditorMouseDown}
						onMouseMove={(e) => {
							setHoverArea('text');
							e.stopPropagation();
						}}
						onDoubleClick={handleEditorDoubleClick}
						onFocus={() => {
							if ((window as any).__bulkFormatting) {
								return; // ignore focus caused by bulk formatting
							}
							// Only handle focus if we're already in editing mode
							// This prevents onFocus from interfering with our click-to-select logic
							if (isEditing) {
								setIsSelected(true);
								// Ensure exclusive selection when focusing the editor
								const selectEvent = new CustomEvent('selectNode', {
									detail: { nodeId: id }
								});
								window.dispatchEvent(selectEvent);
							}
						}}
						onBlur={() => {
							// Do not hide toolbar when focus moves to toolbar/menu
							if (!toolbarPointerDownRef.current) {
								setIsEditing(false);
							}
							// Reflect external selection; do not force selected when losing focus
							setIsSelected(!!selected);
						}}
						onInput={e => {
							const text = (e.target as HTMLDivElement).innerText;
							if (data.onContentChange) {
								data.onContentChange(id, typeof text === 'string' ? text : '');
							}
						}}
						sx={{
							width: '100%',
							outline: 'none',
							cursor: 'text',
							color: isLight ? '#222' : 'rgba(255,255,255,0.9)',
							fontFamily: FONT_FAMILIES[fontFamily],
							// Apply bulk styles based on data.textStyle so formatting works without selection
							fontWeight: (data?.textStyle?.bold ? 700 : 'inherit') as any,
							fontStyle: (data?.textStyle?.italic ? 'italic' : 'inherit') as any,
							textDecoration: ((data?.textStyle?.underline ? 'underline ' : '') + (data?.textStyle?.strikethrough ? 'line-through' : '')).trim() || 'inherit',
							lineHeight: 1.6,
							overflowY: isResizing ? 'hidden' : 'auto', // Hide during resize to avoid flicker
							overflowX: 'hidden', // Hide horizontal scroll
							wordWrap: 'break-word', // Break long words
							userSelect: isResizing ? 'none' : 'text', // Disable selection during resize to avoid repaint jitter
							WebkitUserSelect: 'text', // For Safari
							MozUserSelect: 'text', // For Firefox
							msUserSelect: 'text', // For IE/Edge
							caretColor: isResizing ? 'transparent' : undefined,
							'&::-webkit-scrollbar': {
								width: '6px',
							},
							'&::-webkit-scrollbar-track': {
								background: 'transparent',
							},
							'&::-webkit-scrollbar-thumb': {
								background: isLight ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.3)',
								borderRadius: '3px',
								'&:hover': {
									background: isLight ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.5)',
								},
							},
							'&:focus': {
								outline: 'none'
							},
							'& a': {
								color: isLight
									? '#0066cc'
									: '#60a5fa',
								textDecoration: 'underline',
								cursor: 'pointer',
								'&:hover': {
									textDecoration: 'underline',
									opacity: 0.8
								}
							}
						}}
					/>
					{/* Scroll indicator */}
					{isScrollable && (
						<Box
							sx={{
								position: 'absolute',
								right: 8,
								bottom: 8,
								width: 4,
								height: 20,
								background: '#666',
								borderRadius: 2,
								zIndex: 3,
								pointerEvents: 'none',
								opacity: 0.7,
							}}
						/>
					)}
					{/* Author name at the bottom */}
					{user?.fullName && showAuthorName && (
						<Box
							sx={{
								color: isLight ? '#333' : 'rgba(255,255,255,0.9)',
								fontWeight: 500,
								fontSize: 12,
								letterSpacing: 0.3,
								textTransform: 'uppercase',
								opacity: 0.8,
								position: 'absolute',
								left: 24,
								bottom: 16,
								zIndex: 3,
								pointerEvents: 'none',
								userSelect: 'none',
								padding: '2px 8px',
								borderRadius: '4px',
								backdropFilter: 'blur(4px)',
							}}
						>
							{user.fullName}
						</Box>
					)}
				</Box>
			</Box>
		</Box>
	);
};

export default memo(StickyNote);