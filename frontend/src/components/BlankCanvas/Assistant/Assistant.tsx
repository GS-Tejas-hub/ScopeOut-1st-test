import { useState, useEffect } from "react";
import { Drawer } from "@mui/material";
import AssistantHeader from "./AssistantHeader";
import MessagesList from "./MessagesList";
import InputFooter from "./InputFooter";
import VoiceAssistant from "./VoiceAssistant";
import AgenticAI from "./AgenticAI";
import { useUser } from "../../../context/UserContext";
import { aiService, AIResponse } from "../../../lib/aiService";
import { structuredAIService, StructuredAIResponse } from "../../../lib/structuredAIService";
import { executeAIStream, ExecuteAiResponse, AIProvider, runDesignStream, DesignResult } from "../../../api/ai";

interface AssistantProps {
  open: boolean;
  onClose: () => void;
  isLibraryOpen: boolean;
  selectedElement?: any;
  canvasState?: any;
  onAgenticAction?: (action: string, context: any) => void;
  initialPrompt?: string;
}

interface Message {
  id: string;
  sender: "user" | "ai";
  message: string;
  timestamp: string;
  model?: string;
  thinking?: string; // Real AI thinking/reasoning text from the backend
  structuredResponse?: StructuredAIResponse['structuredResponse'];
  executeWorkflow?: ExecuteAiResponse; // New field for execute workflow
  thinkingSteps?: Array<{
    id: string;
    title: string;
    content: string;
    status: 'pending' | 'thinking' | 'completed';
    estimatedTime?: string;
    actualTime?: string;
    startTime?: number;
  }>;
}

const Assistant = ({
  open,
  onClose,
  isLibraryOpen,
  selectedElement,
  canvasState,
  onAgenticAction,
  initialPrompt
}: AssistantProps) => {
  const { isVoiceChatOpen, isChatFullScreen, aiContext } = useUser();
  const [model, setModel] = useState("gpt-4");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // Streaming state for real-time "typing" effect
  const [streamingPhase, setStreamingPhase] = useState<'idle' | 'thinking' | 'planning' | 'awaiting_action' | 'responding' | 'generating_design' | 'complete'>('idle');
  const [streamingThinking, setStreamingThinking] = useState<string>('');
  const [streamingResponse, setStreamingResponse] = useState<string>('');
  // Plan state for complex tasks
  const [isComplex, setIsComplex] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<{ summary?: string; steps?: Array<{ step: number; title: string; description: string }> } | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string>(''); // Store prompt for regeneration
  // Generated design state
  const [generatedHtml, setGeneratedHtml] = useState<string>('');
  const [designProgress, setDesignProgress] = useState<number>(0);
  const [isGeneratingDesign, setIsGeneratingDesign] = useState(false);
  const [designResult, setDesignResult] = useState<DesignResult | null>(null);
  const [designTimeTaken, setDesignTimeTaken] = useState<string>('');

  const handleModelChange = (value: string) => {
    setModel(value);
  };

  // Auto-send initial prompt when Assistant opens
  useEffect(() => {
    if (open && initialPrompt && initialPrompt.trim() && messages.length === 0) {
      console.log('Assistant: Auto-sending initial prompt:', initialPrompt);
      handleSendMessage(initialPrompt.trim(), model);
    }
  }, [open, initialPrompt, messages.length, model]);

  const handleSendMessage = async (message: string, selectedModel: string, useStructured?: boolean) => {
    if (!message.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      message: message.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Check if this should use execute workflow
      const useExecuteWorkflow = shouldUseExecuteWorkflow(message.trim());

      if (useExecuteWorkflow) {
        // Use execute workflow with streaming
        const aiMessageId = (Date.now() + 1).toString();
        const aiMessage: Message = {
          id: aiMessageId,
          sender: "ai",
          message: message.trim(),
          timestamp: new Date().toISOString(),
          model: selectedModel,
          executeWorkflow: {
            phase: 'thinking',
          },
        };

        // Add placeholder message immediately
        setMessages(prev => [...prev, aiMessage]);

        // Map model to provider
        const providerMap: Record<string, AIProvider> = {
          'gpt-4': AIProvider.OPENAI,
          'claude-3': AIProvider.CLAUDE,
          'gemini-1.5': AIProvider.GEMINI,
        };
        const provider = providerMap[selectedModel.toLowerCase()] || AIProvider.OPENAI;

        // Stream the execute workflow
        await executeAIStream(
          {
            provider,
            prompt: message.trim(),
          },
          (update) => {
            // Update the message with streaming data
            setMessages(prev => prev.map(msg =>
              msg.id === aiMessageId
                ? { ...msg, executeWorkflow: update }
                : msg
            ));
          }
        );

        setIsLoading(false);
        return;
      }

      // Check if this is a complex request that should use structured responses
      // Note: Currently disabled - all requests go through streaming flow
      const isComplexRequest = useStructured || shouldUseStructuredResponse(message.trim());

      // Use AIResponse type - streaming flow handles complexity detection
      let aiResponse: AIResponse;

      if (isComplexRequest) {
        aiResponse = await structuredAIService.generateStructuredResponse(
          message.trim(),
          selectedModel,
          {
            selectedElement,
            canvasState,
            mode: aiContext.mode,
            prompt: message.trim()
          }
        );
      } else {
        // Use streaming for simple requests - shows thinking in real-time
        // IMPORTANT: Reset ALL state for new message
        setStreamingPhase('thinking');
        setStreamingThinking('');  // Clear old thinking text
        setStreamingResponse('');  // Clear old response
        setIsComplex(false);       // Reset complexity flag
        setCurrentPlan(null);      // Clear old plan
        setPendingPrompt(message.trim());  // Store for regeneration

        // Build conversation history from current messages for context
        const conversationHistory = messages.map(msg => ({
          role: msg.sender === 'user' ? 'user' as const : 'assistant' as const,
          content: msg.message
        }));

        console.log('[Assistant] Starting new streaming request with', conversationHistory.length, 'previous messages');

        aiResponse = await aiService.getAIResponseStreaming(
          message.trim(),
          selectedModel,
          {
            selectedElement,
            canvasState,
            mode: aiContext.mode,
            prompt: message.trim(),
            // Pass conversation history for session-based memory
            conversationHistory
          },
          (update) => {
            console.log('[Assistant] Streaming update:', update.phase, 'thinking:', update.thinking?.substring(0, 50));

            // Real-time updates for "typing" effect
            if (update.phase === 'thinking' || update.phase === 'thinking_complete') {
              setStreamingPhase('thinking');
              if (update.thinking) {
                console.log('[Assistant] Setting thinking text:', update.thinking.substring(0, 100));
                setStreamingThinking(update.thinking);
              }
            } else if (update.phase === 'planning') {
              setStreamingPhase('planning');
              setIsComplex(true);
            } else if (update.phase === 'awaiting_action') {
              console.log('[Assistant] Reached awaiting_action - should STOP here');
              setStreamingPhase('awaiting_action');
              setIsComplex(true);
              if (update.plan) {
                setCurrentPlan(update.plan);
              }
            } else if (update.phase === 'responding') {
              setStreamingPhase('responding');
              if (update.response) {
                setStreamingResponse(update.response);
              }
            } else if (update.phase === 'complete') {
              setStreamingPhase('complete');
            }
          }
        );

        console.log('[Assistant] Streaming complete. isComplex:', aiResponse.isComplex, 'plan:', !!aiResponse.plan);

        // For complex tasks that await action, STOP HERE and wait for user action
        if (aiResponse.isComplex && aiResponse.plan) {
          console.log('[Assistant] Complex task detected - waiting for user action (Run/Regenerate)');
          setIsLoading(false);
          // Keep streamingPhase as 'awaiting_action' - don't reset!
          // Don't add AI message yet - waiting for user to click Run
          return;
        }

        // Only for simple tasks: Reset streaming state after completion
        setStreamingPhase('idle');
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        message: aiResponse.content,
        timestamp: aiResponse.timestamp,
        model: aiResponse.model,
        thinking: 'thinking' in aiResponse ? aiResponse.thinking : undefined,
        structuredResponse: 'structuredResponse' in aiResponse ? aiResponse.structuredResponse : undefined,
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('AI response error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        message: "Sorry, I encountered an error while processing your request. Please try again.",
        timestamp: new Date().toISOString(),
        model: selectedModel,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const shouldUseStructuredResponse = (message: string): boolean => {
    // DISABLED: All requests should now go through the streaming flow
    // which includes the new thinking → planning → await action flow for complex tasks
    // The complexity detection is now handled in the backend
    return false;

    /*
    const complexKeywords = [
      'generate', 'create', 'design', 'build', 'develop', 'make', 'construct',
      'ui', 'interface', 'app', 'website', 'dashboard', 'layout', 'mockup',
      'prototype', 'wireframe', 'user experience', 'user interface',
      'food delivery', 'e-commerce', 'social media', 'dashboard', 'admin panel'
    ];

    const lowerMessage = message.toLowerCase();
    return complexKeywords.some(keyword => lowerMessage.includes(keyword));
    */
  };

  const shouldUseExecuteWorkflow = (message: string): boolean => {
    // DISABLED: All complex tasks should now go through the new planning flow
    // which stops and waits for user to click Run
    // This gives users control over when to execute the plan

    // TODO: Re-enable this when "Run" button implementation is complete
    // For now, return false so all requests use the streaming/planning flow
    return false;

    /*
    // Only use execute workflow for EXPLICIT build/create commands with sufficient detail
    // Not for simple questions or short messages (must be > 15 chars to avoid "Hi", "Hello", etc.)
    const lowerMessage = message.toLowerCase().trim();

    // Short messages should never trigger execute workflow
    if (lowerMessage.length < 20) {
      return false;
    }

    // Must contain both an action keyword AND a specific thing to build
    const actionKeywords = ['build', 'create', 'generate', 'develop', 'make', 'implement', 'setup', 'construct'];
    const targetKeywords = ['app', 'page', 'component', 'form', 'dashboard', 'website', 'ui', 'interface', 'system'];

    const hasAction = actionKeywords.some(keyword => lowerMessage.includes(keyword));
    const hasTarget = targetKeywords.some(keyword => lowerMessage.includes(keyword));

    // Only trigger execute workflow if BOTH action AND target are present
    return hasAction && hasTarget;
    */
  };

  const handleAgenticAction = (action: string, context: any) => {
    if (onAgenticAction) {
      onAgenticAction(action, context);
    }
  };

  // Clear messages when assistant is closed and reopened
  useEffect(() => {
    if (!open) {
      setMessages([]);
    }
  }, [open]);

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={open && !isChatFullScreen}
      sx={{
        mr: open ? 5 : 0,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: "415px",
          boxSizing: "border-box",
          border: "1px solid #e0e0e0",
          borderRadius: "8px",
          boxShadow: "2px 0px 5px rgba(148, 98, 98, 0.1)",
          overflowy: "hidden",
          display: "flex",
          flexDirection: "column",
          // Position the drawer below the header
          top: "70px", // Adjust this value based on your header height
          height: "calc(100vh - 85px)", // Subtract header height from full viewport height
          left: isLibraryOpen ? "400px" : "20px",
          position: "fixed", // Make sure it's positioned relative to viewport
        },
      }}
    >
      <AssistantHeader onClose={onClose} />
      {isVoiceChatOpen ? (
        <VoiceAssistant />
      ) : (
        <>
          {/* Main Content Area */}
          {aiContext.mode === 'agentic' ? (
            <AgenticAI
              onAction={handleAgenticAction}
              selectedElement={selectedElement}
              canvasState={canvasState}
            />
          ) : (
            <MessagesList
              messages={messages.map(msg => ({
                ...msg,
                thinkingSteps: msg.thinkingSteps?.filter(step => step.status === 'thinking' || step.status === 'completed').map(step => ({
                  ...step,
                  status: step.status as 'thinking' | 'completed'
                })) || []
              }))}
              isLoading={isLoading}
              showThinkingProcess={true}
              isWriting={streamingPhase === 'responding'}
              useAgenticMode={false}
              streamingThinking={streamingThinking}
              streamingPhase={streamingPhase}
              streamingResponse={streamingResponse}
              isComplex={isComplex}
              currentPlan={currentPlan}
              generatedHtml={generatedHtml}
              designProgress={designProgress}
              isGeneratingDesign={isGeneratingDesign}
              designResult={designResult}
              designTimeTaken={designTimeTaken}
              onRunPlan={async () => {
                console.log('[Assistant] Run plan clicked - starting design generation');

                // Set generating state
                setIsGeneratingDesign(true);
                setStreamingPhase('generating_design');
                setDesignProgress(0);
                setGeneratedHtml('');
                setDesignResult(null);
                setDesignTimeTaken('');

                try {
                  // Map model to provider
                  const modelToProvider = (modelName: string): AIProvider => {
                    if (modelName.toLowerCase().includes('claude')) return AIProvider.CLAUDE;
                    if (modelName.toLowerCase().includes('gemini')) return AIProvider.GEMINI;
                    return AIProvider.OPENAI;
                  };

                  // Build conversation history
                  const conversationHistory = messages.map(msg => ({
                    role: msg.sender === 'user' ? 'user' as const : 'assistant' as const,
                    content: msg.message
                  }));

                  const response = await runDesignStream(
                    {
                      provider: modelToProvider(model),
                      originalPrompt: pendingPrompt,
                      plan: currentPlan || undefined,
                      conversationHistory,
                    },
                    (update) => {
                      if (update.progress !== undefined) {
                        setDesignProgress(update.progress);
                      }
                      if (update.htmlContent) {
                        setGeneratedHtml(update.htmlContent);
                      }
                      if (update.designResult) {
                        setDesignResult(update.designResult);
                      }
                      if (update.timeTaken) {
                        setDesignTimeTaken(update.timeTaken);
                      }
                    }
                  );

                  if (response.phase === 'complete') {
                    if (response.htmlContent) {
                      setGeneratedHtml(response.htmlContent);
                    }
                    if (response.designResult) {
                      setDesignResult(response.designResult);
                    }
                    if (response.timeTaken) {
                      setDesignTimeTaken(response.timeTaken);
                    }
                    setStreamingPhase('complete');
                    setIsLoading(false);
                  } else if (response.phase === 'error') {
                    console.error('[Assistant] Design generation error:', response.error);
                    setStreamingPhase('idle');
                  }
                } catch (error) {
                  console.error('[Assistant] Failed to run design:', error);
                  setStreamingPhase('idle');
                } finally {
                  setIsGeneratingDesign(false);
                }
              }}
              onRegeneratePlan={() => {
                // Regenerate the plan with the same prompt
                if (pendingPrompt) {
                  setStreamingPhase('idle');
                  setIsComplex(false);
                  setCurrentPlan(null);
                  handleSendMessage(pendingPrompt, model);
                }
              }}
            />
          )}

          {/* Input Footer - Always visible for mode switching */}
          <InputFooter
            model={model}
            onModelChange={handleModelChange}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        </>
      )}
    </Drawer>
  );
};

export default Assistant;
