import { Box } from "@mui/material"
import { useCanvasStore } from "../../../store";
import * as Templates from '../../../components/StartWithAI/templates';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import ChatScreen from "../../../components/StartWithAI/ChatScreen";
import { Sidebar } from "../../../components/StartWithAI/Sidebar";
import { Canvas } from "../../../components/StartWithAI/Canvas";
// import { AIChatbot } from "../../../components/StartWithAI/AIChatbot";
import LeftSection from "../../../components/StartWithAI/Layout/Header/LeftSection";
import RightSection from "../../../components/StartWithAI/Layout/Header/RightSection";


const StartWithAi = () => {
    const { showCanvas, selectedBlock } = useCanvasStore();
    // If we have a selected block, show its template
    if (selectedBlock) {
        // Map block types to template components
        const templateMap: { [key: string]: React.ComponentType } = {
            interviewGenerator: Templates.InterviewGenerator,
            marketAnalysis: Templates.MarketAnalysis,
            //   trendRadar: Templates.TrendRadar,
            //   competitiveMatrix: Templates.CompetitiveMatrix,
            //   patternRecognition: Templates.PatternRecognition,
            empathyMapper: Templates.EmpathyMapper,
            personaBuilder: Templates.PersonaBuilder,
            swotAnalyzer: Templates.SwotAnalyzer,
            ideaGenerator: Templates.IdeaGenerator,
            //   designSprint: Templates.DesignSprint,
            mindMapper: Templates.MindMapper,
            //   valueProposition: Templates.ValueProposition,
            wireframeBuilder: Templates.WireframeBuilder,
            rapidPrototyper: Templates.RapidPrototyper,
            //   storyboarder: Templates.Storyboarder,
            mvpPlanner: Templates.MVPPlanner,
            testPlanner: Templates.TestPlanner,
            feedbackAnalyzer: Templates.FeedbackAnalyzer,
            heuristicReview: Templates.HeuristicReview,
            //   a11yTester: Templates.A11YTester,
            impactAnalyzer: Templates.ImpactAnalyzer,
            //   sentimentTracker: Templates.SentimentTracker,
            roiCalculator: Templates.ROICalculator
        };

        // Get the template component for this block type
        const TemplateComponent = templateMap[selectedBlock.type];
        if (TemplateComponent) {
            return <TemplateComponent />;
        }
    }

    // If no template or not showing canvas, show dashboard
    if (!showCanvas) {
        return <ChatScreen />;
    }

    // Otherwise show the main canvas
    return (
        <DndProvider backend={HTML5Backend}>
            <Box sx={{ display: "flex", flexDirection: "column", height: "100vh" }}>
                <LeftSection />
                <RightSection />
                <Box sx={{ display: "flex", flex: 1, overflow: "hidden" }}>
                    <Sidebar />
                    <Canvas />
                    {/* <AIChatbot /> */}
                </Box>
            </Box>
        </DndProvider>
    );
}

export default StartWithAi