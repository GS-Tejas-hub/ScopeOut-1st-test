import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import StructuredMessageBubble from './StructuredMessageBubble';

const StructuredResponseDemo: React.FC = () => {
    const demoStructuredResponse = {
        thinking: {
            content: "The user wants me to generate a complete UI design for a food delivery app. This requires creating multiple screens including home page, restaurant listings, search functionality, category filters, restaurant detail pages, cart, and order tracking. Since they want either an image or HTML/CSS layout, I'll use the Code agent to create a comprehensive HTML/CSS implementation that demonstrates all the required screens with modern UI/UX principles, mobile-responsive design, and visually appealing elements. This will be more interactive and detailed than a static image.",
            duration: "2 minutes",
            completed: true
        },
        planning: {
            goal: "Create a comprehensive food delivery app UI design with HTML/CSS.",
            steps: [
                {
                    id: "step-1",
                    title: "Design and implement the home page with restaurant listings, featured dishes, search bar, and category filters.",
                    description: "Create the main landing screen with navigation and key features",
                    completed: true
                },
                {
                    id: "step-2",
                    title: "Create individual restaurant pages with menu items, prices, and add to cart functionality.",
                    description: "Build detailed restaurant views with interactive menus",
                    completed: true
                },
                {
                    id: "step-3",
                    title: "Build a shopping cart page with selected items, quantity controls, and checkout options.",
                    description: "Implement cart management and checkout flow",
                    completed: true
                },
                {
                    id: "step-4",
                    title: "Design an order tracking page with real-time status updates.",
                    description: "Create order tracking interface with progress indicators",
                    completed: true
                },
                {
                    id: "step-5",
                    title: "Implement responsive design for mobile devices with modern UI/UX principles.",
                    description: "Ensure mobile-first design and cross-device compatibility",
                    completed: true
                }
            ],
            completed: true
        },
        execution: {
            agent: "Designer",
            task: "Create a comprehensive food delivery app UI design with HTML/CSS.",
            approach: [
                "I'll create a single-page application with multiple screens that can be navigated between, featuring:",
                "Modern mobile-first responsive design",
                "Clear, intuitive interface with smooth animations",
                "Restaurant listings with categories and search",
                "Individual restaurant menus with cart functionality",
                "Shopping cart with quantity controls",
                "Order tracking with status updates",
                "Cohesive color scheme and visual hierarchy"
            ],
            completed: true
        },
        results: {
            title: "Generated UI Preview",
            content: "Successfully created a comprehensive food delivery app UI design that includes all the requested features. The app is fully functional and the design follows modern mobile app conventions with a clean, intuitive interface that makes food ordering effortless and enjoyable for users.",
            features: [
                {
                    category: "Home Page Features",
                    items: [
                        "Restaurant listings with ratings and delivery info",
                        "Featured dishes carousel",
                        "Search bar functionality",
                        "Category filters (Pizza, Burgers, Asian, Desserts, Healthy)",
                        "Location display and user profile access"
                    ]
                },
                {
                    category: "Modern UI/UX Design Principles",
                    items: [
                        "Mobile-first responsive design optimized for all devices",
                        "Clean, cohesive color scheme with vibrant, food-focused colors",
                        "Smooth animations and micro-interactions",
                        "Card-based layout with modern shadows and rounded corners",
                        "Intuitive navigation with bottom tab bar",
                        "Visual feedback for user actions"
                    ]
                },
                {
                    category: "Interactive Elements",
                    items: [
                        "Working add-to-cart system",
                        "Quantity controls in cart",
                        "Screen navigation between all pages",
                        "Category filtering",
                        "Search functionality",
                        "Real-time cart badge updates"
                    ]
                }
            ],
            completed: true
        },
        actions: [
            { label: "Improve metrics", icon: "lightbulb", action: "improve" },
            { label: "Download report", icon: "download", action: "download" },
            { label: "Generate more ideas", icon: "rocket", action: "generate" }
        ]
    };

    return (
        <Box sx={{ p: 2, maxWidth: 500, mx: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 2, textAlign: 'center', color: '#2B776E' }}>
                Structured Response Demo
            </Typography>

            <Paper sx={{ p: 2, mb: 2, backgroundColor: '#f9f9f9' }}>
                <Typography variant="body2" sx={{ fontStyle: 'italic', color: '#666' }}>
                    User: "Generate me a UI of food delivery app"
                </Typography>
            </Paper>

            <StructuredMessageBubble
                sender="ai"
                message="I'll help you create a comprehensive food delivery app UI design."
                model="GPT-4"
                timestamp={new Date().toISOString()}
                structuredResponse={demoStructuredResponse}
            />

            <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Button
                    variant="contained"
                    sx={{
                        backgroundColor: '#2B776E',
                        '&:hover': { backgroundColor: '#24685F' },
                        textTransform: 'none',
                        fontFamily: "Space Grotesk, sans-serif",
                        fontWeight: 500,
                        borderRadius: '8px',
                        px: 3,
                        py: 1
                    }}
                >
                    Try This Feature
                </Button>
            </Box>
        </Box>
    );
};

export default StructuredResponseDemo;
