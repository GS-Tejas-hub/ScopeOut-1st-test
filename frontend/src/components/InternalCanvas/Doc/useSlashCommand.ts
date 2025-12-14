import { useEffect, useState, useRef } from 'react';
import { Editor } from '@tiptap/react';

interface SlashCommandItem {
  title: string;
  description: string;
  icon?: string;
  command: (editor: Editor) => void;
}

export const useSlashCommand = (editor: Editor | null) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const isProcessingRef = useRef(false);
  const lastQueryRef = useRef('');

  const slashCommandItems: SlashCommandItem[] = [
    {
      title: 'Heading 1',
      description: 'Big section heading',
      icon: 'H1',
      command: (editor) => {
        editor.chain().focus().toggleHeading({ level: 1 }).run();
      },
    },
    {
      title: 'Heading 2',
      description: 'Medium section heading',
      icon: 'H2',
      command: (editor) => {
        editor.chain().focus().toggleHeading({ level: 2 }).run();
      },
    },
    {
      title: 'Heading 3',
      description: 'Small section heading',
      icon: 'H3',
      command: (editor) => {
        editor.chain().focus().toggleHeading({ level: 3 }).run();
      },
    },
    {
      title: 'Bullet List',
      description: 'Create a bulleted list',
      icon: '•',
      command: (editor) => {
        editor.chain().focus().toggleBulletList().run();
      },
    },
    {
      title: 'Numbered List',
      description: 'Create a numbered list',
      icon: '1.',
      command: (editor) => {
        editor.chain().focus().toggleOrderedList().run();
      },
    },
    {
      title: 'Quote',
      description: 'Capture a quote',
      icon: '"',
      command: (editor) => {
        editor.chain().focus().toggleBlockquote().run();
      },
    },
    {
      title: 'Code Block',
      description: 'Capture a code snippet',
      icon: '</>',
      command: (editor) => {
        editor.chain().focus().toggleCodeBlock().run();
      },
    },
    {
      title: 'Divider',
      description: 'Visually divide blocks',
      icon: '---',
      command: (editor) => {
        editor.chain().focus().setHorizontalRule().run();
      },
    },
  ];

  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      // Prevent infinite loops
      if (isProcessingRef.current) return;
      
      const { selection } = editor.state;
      const { $from } = selection;
      
      // Get the current node and its text content
      const node = $from.parent;
      const nodeText = node.textContent;
      const offset = $from.parentOffset;
      
      // Check if we're at the start of a paragraph/block
      const isAtStart = offset === 0 || (offset === 1 && nodeText[0] === '/');
      
      // Get text from the start of the node to cursor
      const textBeforeCursor = nodeText.slice(0, offset);
      
      // Check if line starts with "/"
      if (isAtStart && textBeforeCursor === '/') {
        isProcessingRef.current = true;
        
        // Get cursor position
        const coords = editor.view.coordsAtPos(selection.from);
        const editorElement = editor.view.dom.closest('.doc-editor-content');
        if (editorElement) {
          const rect = (editorElement as HTMLElement).getBoundingClientRect();
          setPosition({
            x: coords.left - rect.left,
            y: coords.top - rect.top + 20,
          });
        }

        if (!isOpen) {
          setQuery('');
          setIsOpen(true);
          setSelectedIndex(0);
        }
        
        isProcessingRef.current = false;
      } else if (isAtStart && textBeforeCursor.startsWith('/')) {
        // Update query while menu is open
        const newQuery = textBeforeCursor.slice(1).trim();
        if (newQuery !== lastQueryRef.current) {
          isProcessingRef.current = true;
          setQuery(newQuery);
          setSelectedIndex(0);
          lastQueryRef.current = newQuery;
          isProcessingRef.current = false;
        }
      } else if (isOpen && !textBeforeCursor.startsWith('/')) {
        // Close menu if we're no longer typing a slash command
        isProcessingRef.current = true;
        setIsOpen(false);
        setQuery('');
        lastQueryRef.current = '';
        isProcessingRef.current = false;
      }
    };

    editor.on('update', handleUpdate);
    editor.on('selectionUpdate', handleUpdate);

    return () => {
      editor.off('update', handleUpdate);
      editor.off('selectionUpdate', handleUpdate);
    };
  }, [editor, isOpen]);

  const handleCommand = (item: SlashCommandItem) => {
    if (!editor || isProcessingRef.current) return;

    isProcessingRef.current = true;

    const { selection } = editor.state;
    const { $from } = selection;
    const nodeText = $from.parent.textContent;
    
    if (nodeText.startsWith('/')) {
      // Delete the slash and query text from the start of the node
      const nodeStart = $from.start();
      const deleteFrom = nodeStart;
      const deleteTo = $from.pos;
      
      editor
        .chain()
        .focus()
        .deleteRange({ from: deleteFrom, to: deleteTo })
        .run();
    }

    // Small delay to ensure deletion completes
    setTimeout(() => {
      item.command(editor);
      setIsOpen(false);
      setQuery('');
      lastQueryRef.current = '';
      isProcessingRef.current = false;
    }, 10);
  };

  const filteredItems = query
    ? slashCommandItems.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.description.toLowerCase().includes(query.toLowerCase())
      )
    : slashCommandItems;

  return {
    isOpen,
    query,
    position,
    selectedIndex,
    setSelectedIndex,
    items: filteredItems,
    handleCommand,
    setIsOpen,
  };
};

