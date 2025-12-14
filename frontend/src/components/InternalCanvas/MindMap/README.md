# Mind Map Feature

A complete mind map implementation using React Flow, similar to Mural's mind map feature.

## Features

- ✅ Resizable nodes with NodeResizer
- ✅ Four directional connector buttons (top, right, bottom, left)
- ✅ Smooth curved edges with animations
- ✅ Auto-positioning of new nodes based on direction
- ✅ Hide connector buttons for connected directions
- ✅ Grid background with snap-to-grid
- ✅ Keyboard shortcuts (Delete/Backspace to remove nodes/edges)
- ✅ Modern, clean styling matching Miro's aesthetic

## Usage

### Basic Usage

```tsx
import { MindMapCanvas } from './components/InternalCanvas/MindMap';

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <MindMapCanvas />
    </div>
  );
}
```

### With Custom Initial State

```tsx
import { MindMapCanvas } from './components/InternalCanvas/MindMap';
import { Node, Edge } from '@xyflow/react';

const initialNodes: Node[] = [
  {
    id: 'root-1',
    type: 'mindMapNode',
    position: { x: 400, y: 300 },
    data: { label: 'Central Idea' },
  },
];

const initialEdges: Edge[] = [];

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <MindMapCanvas 
        initialNodes={initialNodes}
        initialEdges={initialEdges}
      />
    </div>
  );
}
```

### With Callbacks

```tsx
import { MindMapCanvas } from './components/InternalCanvas/MindMap';

function App() {
  const handleNodeCreate = (node: Node) => {
    console.log('New node created:', node);
    // Save to backend, update state, etc.
  };

  const handleEdgeCreate = (edge: Edge) => {
    console.log('New edge created:', edge);
    // Save to backend, update state, etc.
  };

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <MindMapCanvas 
        onNodeCreate={handleNodeCreate}
        onEdgeCreate={handleEdgeCreate}
      />
    </div>
  );
}
```

## Integration with Internal Canvas

To integrate the mind map feature into your existing internal canvas:

1. **Add to nodeTypes in InternalCanvasPage:**

```tsx
import { MindMapNode } from '../../components/InternalCanvas/MindMap';

const nodeTypes: any = {
    // ... existing node types
    mindMapNode: MindMapNode,
};
```

2. **Add to edgeTypes in CanvasArea:**

```tsx
import { MindMapEdge } from '../../components/InternalCanvas/MindMap';

const edgeTypes: EdgeTypes = useMemo(() => ({
    "custom-edge": (edgeProps) => (
        <CustomEdge {...edgeProps} setEdges={setEdges} />
    ),
    "mindMapEdge": (edgeProps) => (
        <MindMapEdge {...edgeProps} setEdges={setEdges} />
    ),
}), [setEdges]);
```

3. **Create nodes with mindMapNode type:**

```tsx
const newNode: Node = {
    id: 'mindmap-1',
    type: 'mindMapNode',
    position: { x: 400, y: 300 },
    data: { 
        label: 'My Mind Map Node',
        onCreateNode: handleCreateNode, // Required for connector buttons
        edges: edges, // Required to hide connected directions
    },
};
```

## Component Structure

```
MindMap/
├── MindMapCanvas.tsx    # Main React Flow canvas component
├── MindMapNode.tsx      # Custom resizable node with connectors
├── MindMapEdge.tsx      # Custom edge styling
├── NodeConnectorButton.tsx  # Connector button component
├── index.ts             # Exports
└── README.md           # This file
```

## API Reference

### MindMapCanvas Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `initialNodes` | `Node[]` | `[]` | Initial nodes to display |
| `initialEdges` | `Edge[]` | `[]` | Initial edges to display |
| `onNodesChange` | `(changes: NodeChange[]) => void` | - | Callback when nodes change |
| `onEdgesChange` | `(changes: EdgeChange[]) => void` | - | Callback when edges change |
| `onNodeCreate` | `(node: Node) => void` | - | Callback when a new node is created |
| `onEdgeCreate` | `(edge: Edge) => void` | - | Callback when a new edge is created |

### MindMapNodeData

```typescript
interface MindMapNodeData {
    label: string;
    onCreateNode?: (parentId: string, direction: 'top' | 'right' | 'bottom' | 'left') => void;
    edges?: Edge[];
}
```

## Keyboard Shortcuts

- **Delete / Backspace**: Delete selected nodes and edges
- **Shift + Drag**: Multi-select nodes
- **Drag**: Move nodes

## Styling

The mind map uses the following color scheme:
- Primary color: `#2B776E` (teal green)
- Background: `#fafafa` (light gray)
- Node border: `#e0e0e0` (gray) / `#2B776E` (when selected)
- Grid: `#e0e0e0` (gray)

## Testing Checklist

- [x] Create root node
- [x] Click connector to create child node
- [x] Edge connects parent to child
- [x] Connector disappears on connected direction
- [x] Node resizing works
- [x] Node dragging works
- [x] Multiple branches from same node
- [x] Delete nodes and edges
- [x] Select/deselect shows/hides connectors

## Notes

- Nodes are resizable with a minimum size of 120x40px
- New nodes are positioned 250px away from parent in the selected direction
- Edges use smooth step paths with 20px border radius
- Connector buttons only appear when node is selected
- Connector buttons are hidden for directions that already have connections

