import { useRef, useEffect, useState, useCallback } from 'react';
import { Box, Typography } from "@mui/material";
import MessageBubble from "./MessageBubble";
import StructuredMessageBubble from "./StructuredMessageBubble";
import ThinkingProcess, { ThinkingStep } from "./ThinkingProcess";
import PlanProcess from "./PlanProcess";
import AgenticThinkingProcess from "./AgenticThinkingProcess";
import ExecuteWorkflowMessage from "./ExecuteWorkflowMessage";
import HtmlPreview from "./HtmlPreview";
import DesignResultCard from "./DesignResultCard";
import WorkflowPanel from "./WorkflowPanel";
import { useUser } from "../../../context/UserContext";
import { AIResponse } from "../../../lib/aiService";
import { StructuredAIResponse } from "../../../lib/structuredAIService";
import { ExecuteAiResponse, AIProvider } from "../../../api/ai";


interface MessagesListProps {
  messages: Array<{
    id: string;
    sender: "user" | "ai";
    message: string;
    timestamp: string;
    model?: string;
    thinking?: string; // Real AI thinking text from backend
    structuredResponse?: StructuredAIResponse['structuredResponse'];
    executeWorkflow?: ExecuteAiResponse; // New field for execute workflow
    thinkingSteps?: ThinkingStep[];
    isAgentic?: boolean; // New prop to indicate if this should use agentic processing
  }>;
  isLoading?: boolean;
  showThinkingProcess?: boolean;
  isWriting?: boolean; // New prop to indicate if AI is writing
  useAgenticMode?: boolean; // New prop to enable agentic mode
  // Streaming props for real-time "typing" effect
  streamingThinking?: string;
  streamingPhase?: 'idle' | 'thinking' | 'planning' | 'awaiting_action' | 'responding' | 'generating_design' | 'intelligent_workflow' | 'complete';
  streamingResponse?: string; // For word-by-word response display
  // Plan props for complex tasks
  isComplex?: boolean;
  currentPlan?: { summary?: string; steps?: Array<{ step: number; title: string; description: string }> } | null;
  onRunPlan?: () => void;
  onRegeneratePlan?: () => void;
  // Design generation props
  generatedHtml?: string;
  designProgress?: number;
  isGeneratingDesign?: boolean;
  designResult?: {
    designTitle: string;
    designDescription: string;
    implementationApproach: string[];
    htmlPages: Array<{ title: string; content: string }>;
    featuresDelivered: Array<{ category: string; items: string[] }>;
    summaryText: string;
    reactFiles?: Record<string, string> | null;
  } | null;
  designTimeTaken?: string;
  // Intelligent workflow props
  useIntelligentWorkflow?: boolean;
  provider?: AIProvider;
  lastUserPrompt?: string;
  onWorkflowComplete?: (pages: any[]) => void;
  // Chat persistence for MongoDB
  chatId?: string | null;
  projectId?: string | null;
}


const MessagesList = ({
  messages,
  isLoading = false,
  showThinkingProcess = true,
  isWriting = false,
  useAgenticMode = false,
  streamingThinking = '',
  streamingPhase = 'idle',
  streamingResponse = '',
  isComplex = false,
  currentPlan = null,
  onRunPlan,
  onRegeneratePlan,
  generatedHtml = '',
  designProgress = 0,
  isGeneratingDesign = false,
  designResult = null,
  designTimeTaken = '',
  // Intelligent workflow props
  useIntelligentWorkflow = false,
  provider = AIProvider.OPENAI,
  lastUserPrompt = '',
  onWorkflowComplete,
  // Chat persistence
  chatId = null,
  projectId = null
}: MessagesListProps) => {
  // Auto-scroll refs and state
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [userScrolledUp, setUserScrolledUp] = useState(false);
  const lastScrollTop = useRef(0);

  // Check if user has manually scrolled up
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;

    // User scrolled up if current scroll is less than last AND not at bottom
    if (scrollTop < lastScrollTop.current && !isAtBottom) {
      setUserScrolledUp(true);
    } else if (isAtBottom) {
      setUserScrolledUp(false);
    }

    lastScrollTop.current = scrollTop;
  }, []);

  // Auto-scroll to bottom when new messages/content arrive
  const scrollToBottom = useCallback((force = false) => {
    if ((force || !userScrolledUp) && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [userScrolledUp]);

  // Scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Scroll during streaming (thinking text updates)
  useEffect(() => {
    if (streamingThinking || isLoading) {
      scrollToBottom();
    }
  }, [streamingThinking, isLoading, scrollToBottom]);

  // Force scroll when user sends a message (messages length increases with user message)
  const prevMessagesLength = useRef(messages.length);
  useEffect(() => {
    // Check if a new user message was added
    if (messages.length > prevMessagesLength.current) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage?.sender === 'user') {
        setUserScrolledUp(false); // Reset scroll lock
        scrollToBottom(true); // Force scroll
      }
    }
    prevMessagesLength.current = messages.length;
  }, [messages, scrollToBottom]);

  // Generate thinking content for AI responses
  const generateThinkingContent = (message: string): string => {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('food delivery') || lowerMessage.includes('ui design')) {
      return 'The user wants me to generate a complete UI design for a food delivery app. This requires creating multiple screens including home page, restaurant listings, search functionality, category filters, restaurant detail pages, cart, and order tracking. Since they want either an image or HTML/CSS layout, I\'ll use the Code agent to create a comprehensive HTML/CSS implementation that demonstrates all the required screens with modern UI/UX principles, mobile-responsive design, and visually appealing elements. This will be more interactive and detailed than a static image.';
    }

    if (lowerMessage.includes('design') || lowerMessage.includes('create') || lowerMessage.includes('build')) {
      return 'Analyzing the user\'s request to understand the scope, requirements, and desired outcome. Gathering relevant information and creating a structured approach to address the request effectively. Implementing the solution with attention to detail and best practices.';
    }

    return 'Analyzing your request and preparing an appropriate response. Understanding the context and determining the best approach to help you effectively.';
  };

  // Determine if a request should use agentic mode
  const shouldUseAgenticMode = (message: string): boolean => {
    const lowerMessage = message.toLowerCase();
    const agenticKeywords = [
      'build', 'create', 'generate', 'develop', 'make', 'construct',
      'setup', 'install', 'configure', 'implement', 'deploy',
      'component', 'app', 'website', 'dashboard', 'system',
      'full-stack', 'backend', 'frontend', 'database', 'api'
    ];

    return agenticKeywords.some(keyword => lowerMessage.includes(keyword));
  };

  // Generate thinking steps for complex AI responses (legacy)
  const generateThinkingSteps = (message: string): ThinkingStep[] => {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('food delivery') || lowerMessage.includes('ui design')) {
      return [
        {
          id: 'analyze',
          title: 'Analyzing Request',
          content: 'The user wants me to generate a complete UI design for a food delivery app. This requires creating multiple screens including home page, restaurant listings, search functionality, category filters, restaurant detail pages, cart, and order tracking.',
          status: 'pending',
          estimatedTime: '2 minutes'
        },
        {
          id: 'plan',
          title: 'Planning Approach',
          content: 'Since they want either an image or HTML/CSS layout, I\'ll use the Code agent to create a comprehensive HTML/CSS implementation that demonstrates all the required screens with modern UI/UX principles, mobile-responsive design, and visually appealing elements.',
          status: 'pending',
          estimatedTime: '1 minute'
        },
        {
          id: 'select',
          title: 'Selecting Tools',
          content: 'This will be more interactive and detailed than a static image. I\'ll create responsive components with proper navigation, state management, and modern design patterns that showcase the full user journey.',
          status: 'pending',
          estimatedTime: '1 minute'
        },
        {
          id: 'generate',
          title: 'Generating Output',
          content: 'Implementing the complete food delivery app UI with all requested features, ensuring mobile responsiveness and modern design principles.',
          status: 'pending',
          estimatedTime: '3 minutes'
        }
      ];
    }

    if (lowerMessage.includes('design') || lowerMessage.includes('create') || lowerMessage.includes('build')) {
      return [
        {
          id: 'understand',
          title: 'Understanding Requirements',
          content: 'Analyzing the user\'s request to understand the scope, requirements, and desired outcome.',
          status: 'pending',
          estimatedTime: '1 minute'
        },
        {
          id: 'research',
          title: 'Research & Planning',
          content: 'Gathering relevant information and creating a structured approach to address the request effectively.',
          status: 'pending',
          estimatedTime: '2 minutes'
        },
        {
          id: 'execute',
          title: 'Executing Solution',
          content: 'Implementing the solution with attention to detail and best practices.',
          status: 'pending',
          estimatedTime: '2 minutes'
        }
      ];
    }

    return [
      {
        id: 'process',
        title: 'Processing Request',
        content: 'Analyzing your request and preparing an appropriate response.',
        status: 'pending',
        estimatedTime: '1 minute'
      }
    ];
  };

  return (
    <Box
      ref={scrollContainerRef}
      onScroll={handleScroll}
      sx={{
        height: "65%",
        py: 2,
        px: 3,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 2
      }}
    >
      {messages.length === 0 && !isLoading ? (
        <Box sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          color: "#666"
        }}>
          <Typography variant="h6" sx={{
            mb: 2,
            fontWeight: 500,
            fontFamily: "Space Grotesk, sans-serif",
            color: "#2B776E"
          }}>
            How can I help you today?
          </Typography>
          <Typography variant="body2" sx={{
            textAlign: "center",
            maxWidth: 365,
            fontFamily: "Inter, sans-serif",
            fontSize: "0.875rem",
            lineHeight: 1.5,
            color: "#666"
          }}>
            Ask me anything about design thinking, product development, or get help with your canvas workflow.
          </Typography>
        </Box>
      ) : (
        <>
          {messages.map((msg) => (
            <Box key={msg.id} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {/* Show thinking process for AI messages */}
              {msg.sender === 'ai' && showThinkingProcess && !msg.structuredResponse && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                  {useAgenticMode && shouldUseAgenticMode(msg.message) ? (
                    <AgenticThinkingProcess
                      userRequest={msg.message}
                      onComplete={(summary) => console.log('Agentic task completed:', summary)}
                      autoStart={true}
                      showProgress={true}
                    />
                  ) : (
                    <ThinkingProcess
                      content={msg.thinking || generateThinkingContent(msg.message)}
                      autoStart={true}
                      showProgress={true}
                      autoComplete={true}
                      thinkingState="completed"
                      estimatedTime="2 minutes"
                    />
                  )}
                </Box>
              )}

              {/* Show the actual message */}
              {msg.executeWorkflow ? (
                <ExecuteWorkflowMessage data={msg.executeWorkflow} />
              ) : msg.structuredResponse ? (
                <StructuredMessageBubble
                  sender={msg.sender}
                  message={msg.message}
                  model={msg.model}
                  timestamp={msg.timestamp}
                  structuredResponse={msg.structuredResponse}
                />
              ) : (
                <MessageBubble
                  sender={msg.sender}
                  message={msg.message}
                  model={msg.model}
                  timestamp={msg.timestamp}
                />
              )}
            </Box>
          ))}
          {/* Show streaming UI during loading, awaiting_action, generating_design, or when design result is present */}
          {(isLoading || streamingPhase === 'awaiting_action' || streamingPhase === 'generating_design' || designResult) && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Thinking Process */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                {useAgenticMode && messages.length > 0 && shouldUseAgenticMode(messages[messages.length - 1]?.message || '') ? (
                  <AgenticThinkingProcess
                    key={`agentic-${messages.length}`}
                    userRequest={messages[messages.length - 1]?.message || 'Processing request...'}
                    onComplete={(summary) => console.log('Agentic task completed:', summary)}
                    autoStart={true}
                    showProgress={true}
                  />
                ) : (
                  <ThinkingProcess
                    key={`thinking-${messages.length}`}
                    content={streamingThinking || "Processing your request..."}
                    autoStart={true}
                    showProgress={true}
                    autoComplete={false}
                    thinkingState={
                      streamingPhase === 'responding' || streamingPhase === 'planning' || streamingPhase === 'awaiting_action' || streamingPhase === 'generating_design' || streamingPhase === 'complete'
                        ? 'completed'
                        : 'thinking'
                    }
                    estimatedTime="30 seconds"
                  />
                )}
              </Box>

              {/* Plan Process - for complex tasks, stays visible during and after design generation */}
              {(streamingPhase === 'planning' || streamingPhase === 'awaiting_action' || streamingPhase === 'generating_design' || streamingPhase === 'complete') && isComplex && !useIntelligentWorkflow && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <PlanProcess
                    key={`plan-${messages.length}`}
                    plan={currentPlan || undefined}
                    planState={
                      streamingPhase === 'awaiting_action' || streamingPhase === 'generating_design' || streamingPhase === 'complete'
                        ? 'completed'
                        : 'planning'
                    }
                    onRun={onRunPlan}
                    onRegenerate={onRegeneratePlan}
                    showActions={streamingPhase === 'awaiting_action'}
                  />
                </Box>
              )}

              {/* Intelligent Workflow Panel - New step-by-step workflow with questions */}
              {(streamingPhase === 'awaiting_action' || streamingPhase === 'intelligent_workflow') && useIntelligentWorkflow && lastUserPrompt && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-start', width: '100%' }}>
                  <WorkflowPanel
                    key={`workflow-${messages.length}`}
                    prompt={lastUserPrompt}
                    provider={provider}
                    onComplete={onWorkflowComplete}
                    onReset={onRegeneratePlan}
                    chatId={chatId}
                    projectId={projectId}
                  />
                </Box>
              )}

              {/* Design Generation Result Card */}
              {(isGeneratingDesign || designResult) && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 2 }}>
                  <DesignResultCard
                    designTitle={designResult?.designTitle || 'Creating your design...'}
                    designDescription={designResult?.designDescription || 'Generating a modern, responsive UI based on your request.'}
                    implementationApproach={designResult?.implementationApproach || [
                      'Modern mobile-first responsive design',
                      'Clean, intuitive interface',
                      'Premium aesthetics',
                    ]}
                    htmlPages={designResult?.htmlPages || []}
                    reactFiles={designResult?.reactFiles || null}
                    featuresDelivered={designResult?.featuresDelivered || []}
                    summaryText={designResult?.summaryText || ''}
                    isComplete={!isGeneratingDesign && !!designResult}
                    timeTaken={designTimeTaken || undefined}
                    isLoading={isGeneratingDesign}
                    progress={designProgress}
                    onImproveMetrics={() => console.log('Improve metrics clicked')}
                    onDownloadReport={() => {
                      // Download the HTML as a file
                      if (designResult?.htmlPages?.[0]?.content) {
                        const blob = new Blob([designResult.htmlPages[0].content], { type: 'text/html' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'design.html';
                        a.click();
                        URL.revokeObjectURL(url);
                      }
                    }}
                    onGenerateMoreIdeas={onRunPlan}
                  />
                </Box>
              )}

              {/* Fallback: Simple HTML Preview for legacy support */}
              {!designResult && generatedHtml && !isGeneratingDesign && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 2 }}>
                  <HtmlPreview
                    htmlContent={generatedHtml}
                    isLoading={false}
                    progress={100}
                    onRegenerate={onRunPlan}
                  />
                </Box>
              )}

              {/* Streaming Response - word by word typing effect */}
              {streamingPhase === 'responding' && streamingResponse && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <Box
                    sx={{
                      p: 1.5,
                      backgroundColor: "#f9f9f9",
                      borderRadius: "8px",
                      maxWidth: "100%",
                      boxShadow: "0px 1px 5px rgba(0,0,0,0.1)",
                      whiteSpace: "pre-line",
                      fontSize: "14px",
                      border: "1px solid #e0e0e0"
                    }}
                  >
                    <Typography sx={{
                      fontSize: "14px",
                      fontFamily: "Inter, sans-serif",
                      lineHeight: 1.5,
                      color: "#333"
                    }}>
                      {streamingResponse}
                      <Box
                        component="span"
                        sx={{
                          display: 'inline-block',
                          width: 8,
                          height: 16,
                          backgroundColor: '#2B776E',
                          ml: 0.5,
                          animation: 'blink 0.8s infinite',
                          '@keyframes blink': {
                            '0%, 50%': { opacity: 1 },
                            '51%, 100%': { opacity: 0 }
                          }
                        }}
                      />
                    </Typography>
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </>
      )}
      {/* Scroll anchor - always at the bottom */}
      <div ref={messagesEndRef} />
    </Box>
  );
};

export default MessagesList;