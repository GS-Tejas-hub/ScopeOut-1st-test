export interface DocNodeData {
  id: string;
  title: string;
  content: string; // TipTap HTML content
  docId?: string;
  width?: number;
  height?: number;
  isHidden?: boolean;
  onSave?: (docId: string, content: string) => Promise<void>;
  onCopy?: (nodeId: string, position: { x: number; y: number }) => void;
  onCut?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
  onAddComment?: () => void;
  onWrapInSection?: () => void;
  onSaveTemplate?: () => void;
  onReset?: () => void;
  onTitleChange?: (nodeId: string, title: string) => void;
  onContentChange?: (nodeId: string, content: string) => void;
  onToggleHide?: (nodeId: string, isHidden: boolean) => void;
  onEditingChange?: (nodeId: string, isEditing: boolean) => void;
}

