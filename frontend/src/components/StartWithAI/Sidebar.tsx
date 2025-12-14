import React, { useState } from 'react';
import { useDrag } from 'react-dnd';
import { useCanvasStore } from '../../store';
import {
  Users, LineChart, Brain, Target, Network, X, FileText,
  Search, Lightbulb, Layout, Wand2, TestTube, BarChart, MessageSquare
} from 'lucide-react';
import { Avatar, Box, IconButton, Stack, TextField, Typography } from "@mui/material";

const blocks = [
  // Research Phase - Top 3
  {
    type: 'interviewGenerator',
    title: 'Interview Generator',
    description: 'Create targeted interview scripts',
    Icon: MessageSquare,
    category: 'Research'
  },
  {
    type: 'marketAnalysis',
    title: 'Market Analysis',
    description: 'Analyze market competitors',
    Icon: LineChart,
    category: 'Research'
  },
  {
    type: 'personaBuilder',
    title: 'Persona Builder',
    description: 'Create user personas',
    Icon: Users,
    category: 'Research'
  },

  // Analysis Phase - Top 3
  {
    type: 'empathyMapper',
    title: 'Empathy Mapper',
    description: 'Map user experiences',
    Icon: Brain,
    category: 'Analysis'
  },
  {
    type: 'swotAnalyzer',
    title: 'SWOT Analyzer',
    description: 'Analyze strengths & weaknesses',
    Icon: Target,
    category: 'Analysis'
  },
  {
    type: 'affinityMapper',
    title: 'Affinity Mapper',
    description: 'Group related insights',
    Icon: Network,
    category: 'Analysis'
  },

  // Ideate Phase - Top 3
  {
    type: 'ideaGenerator',
    title: 'Idea Generator',
    description: 'Generate creative solutions',
    Icon: Lightbulb,
    category: 'Ideate'
  },
  {
    type: 'designSprint',
    title: 'Design Sprint',
    description: 'Run design sprint workshops',
    Icon: Wand2,
    category: 'Ideate'
  },
  {
    type: 'mindMapper',
    title: 'Mind Mapper',
    description: 'Create visual mind maps',
    Icon: Network,
    category: 'Ideate'
  },

  // Prototype Phase - Top 3
  {
    type: 'wireframeBuilder',
    title: 'Wireframe Builder',
    description: 'Create low-fi wireframes',
    Icon: Layout,
    category: 'Prototype'
  },
  {
    type: 'rapidPrototyper',
    title: 'Rapid Prototyper',
    description: 'Build quick prototypes',
    Icon: Box,
    category: 'Prototype'
  },
  {
    type: 'mvpPlanner',
    title: 'MVP Planner',
    description: 'Plan minimum viable product',
    Icon: Target,
    category: 'Prototype'
  },

  // Test Phase - Top 3
  {
    type: 'testPlanner',
    title: 'Test Planner',
    description: 'Plan user testing sessions',
    Icon: TestTube,
    category: 'Test'
  },
  {
    type: 'feedbackAnalyzer',
    title: 'Feedback Analyzer',
    description: 'Analyze user feedback',
    Icon: FileText,
    category: 'Test'
  },
  {
    type: 'heuristicReview',
    title: 'Heuristic Review',
    description: 'Evaluate usability heuristics',
    Icon: Search,
    category: 'Test'
  },

  // Measure Phase - Top 3
  {
    type: 'impactAnalyzer',
    title: 'Impact Analyzer',
    description: 'Measure feature impact',
    Icon: BarChart,
    category: 'Measure'
  },
  {
    type: 'uxMetrics',
    title: 'UX Metrics',
    description: 'Track UX performance',
    Icon: LineChart,
    category: 'Measure'
  },
  {
    type: 'roiCalculator',
    title: 'ROI Calculator',
    description: 'Calculate return on investment',
    Icon: BarChart,
    category: 'Measure'
  }
];

interface BlockItemProps {
  type: string;
  title: string;
  description: string;
  Icon: React.FC<any>;
}

const BlockItem: React.FC<BlockItemProps> = ({ type, title, description, Icon }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'block',
    item: { type, title, description },
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  }));

  return (
    <Box
      ref={drag as unknown as React.Ref<HTMLDivElement>}
      sx={{
        p: 2,
        bgcolor: "white",
        borderRadius: 2,
        boxShadow: "none",
        transition: "box-shadow 0.2s",
        cursor: "move",
        "&:hover": {
          boxShadow: 3,
        },
        opacity: isDragging ? 0.5 : 1,
        mt: 1,
      }}
    >
      <Box display="flex" alignItems="start" gap={2}>
        <Avatar
          sx={{
            width: 32, // 8 w in pixels
            height: 32, // 8 h in pixels
            bgcolor: "#e0e7ff",
            borderRadius: 2, // rounded-lg
          }}
        >
          <Icon style={{ width: "1rem", color: "#4f46e5" }} />
        </Avatar>
        <Box flex={1}>
          <Typography sx={{ fontSize: "0.875rem", fontWeight: 500 }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: "0.75rem", color: "#6b7280", mt: 0.5 }}>
            {description}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export const Sidebar: React.FC = () => {
  const { isSidebarOpen, toggleSidebar } = useCanvasStore();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBlocks = blocks.filter(block => {
    const matchesSearch = searchQuery
      ? block.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      block.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      block.category.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesSearch;
  });

  // Group blocks by category after filtering
  const groupedBlocks = filteredBlocks.reduce((acc, block) => {
    if (!acc[block.category]) {
      acc[block.category] = [];
    }
    acc[block.category].push(block);
    return acc;
  }, {} as Record<string, typeof blocks>);

  if (!isSidebarOpen) return null;

  return (
    <Box sx={{
      width: 320, // Equivalent to w-80
      backgroundColor: "white",
      borderRight: "1px solid #E5E7EB", // Equivalent to border-gray-200
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      mt: 8

    }}
    >
      <Box sx={{ p: 2, borderBottom: "1px solid", borderColor: "grey.300" }}>
        {/* Header Section */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Typography sx={{ fontWeight: 600 }}>
            Add Blocks
          </Typography>
          <IconButton onClick={toggleSidebar}>
            <X size={20} color="#6b7280" />
          </IconButton>
        </Box>

        {/* Search Input */}
        <Box sx={{ position: "relative" }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search blocks..."
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              bgcolor: "grey.100",
              borderRadius: 1,
              "& .MuiOutlinedInput-root": {
                pr: 1,
                pl: 4.5, // Space for search icon
              },
              "& .MuiOutlinedInput-notchedOutline": {
                border: "none",
              },
              "&:focus-within .MuiOutlinedInput-notchedOutline": {
                borderColor: "primary.main",
              },
            }}
          />
          <Search
            size={16}
            color="#9ca3af"
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
            }}
          />
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
        {Object.entries(groupedBlocks).map(([category, categoryBlocks]) => (
          <Box key={category} sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ color: "text.secondary", mb: 1 }}>
              {category}
            </Typography>
            <Stack spacing={1.5}>
              {categoryBlocks.map((block) => (
                <BlockItem
                  key={block.type}
                  type={block.type}
                  title={block.title}
                  description={block.description}
                  Icon={block.Icon}
                />
              ))}
            </Stack>
          </Box>
        ))}

        {Object.keys(groupedBlocks).length === 0 && (
          <Box sx={{ textAlign: "center", color: "text.secondary", py: 4 }}>
            No blocks found matching your search
          </Box>
        )}
      </Box>
    </Box>
  );
};