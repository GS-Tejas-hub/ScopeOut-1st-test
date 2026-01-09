import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Box, Drawer, CircularProgress, Typography } from "@mui/material";
import AssistantHeader from "./AssistantHeader";
import MessagesList from "./MessagesList";
import InputFooter from "./InputFooter";
import VoiceAssistant from "./VoiceAssistant";
import AgenticAI from "./AgenticAI";
import { ChatHistory, ChatHistoryRef } from "../ChatHistory";
import { useUser } from "../../../context/UserContext";
import { aiService, AIResponse } from "../../../lib/aiService";
import { structuredAIService, StructuredAIResponse } from "../../../lib/structuredAIService";
import { executeAIStream, ExecuteAiResponse, AIProvider, runDesignStream, DesignResult } from "../../../api/ai";
import {
  Chat,
  createChat,
  getChatWithMessages,
  updateChatTitle,
  Message as ChatMessage
} from "../../../api/chat";

interface AssistantProps {
  open: boolean;
  onClose: () => void;
  isLibraryOpen: boolean;
  selectedElement?: any;
  canvasState?: any;
  onAgenticAction?: (action: string, context: any) => void;
  initialPrompt?: string;
  projectId?: string;
}

interface Message {
  id: string;
  sender: "user" | "ai";
  message: string;
  timestamp: string;
  model?: string;
  thinking?: string;
  structuredResponse?: StructuredAIResponse['structuredResponse'];
  executeWorkflow?: ExecuteAiResponse;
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

// Convert API Message to UI Message
const convertToUIMessage = (apiMessage: ChatMessage): Message => {
  return {
    id: apiMessage.messageId,
    sender: apiMessage.role === 'user' ? 'user' : 'ai',
    message: apiMessage.content,
    timestamp: apiMessage.timestamp,
    model: apiMessage.aiMetadata?.model,
    thinking: apiMessage.aiMetadata?.thinking,
    thinkingSteps: [],
  };
};

// Generate a smart title from the first message
const generateSmartTitle = (message: string): string => {
  // Clean up the message
  const cleaned = message.trim().replace(/\s+/g, ' ');

  // If it's short enough, use it directly
  if (cleaned.length <= 40) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  // Otherwise, take first 40 chars and add ellipsis
  const truncated = cleaned.substring(0, 40).trim();
  // Try to break at a word boundary
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > 20) {
    return truncated.substring(0, lastSpace) + '...';
  }
  return truncated + '...';
};

const Assistant = ({
  open,
  onClose,
  isLibraryOpen,
  selectedElement,
  canvasState,
  onAgenticAction,
  initialPrompt,
  projectId
}: AssistantProps) => {
  const { isVoiceChatOpen, isChatFullScreen, aiContext } = useUser();
  const [model, setModel] = useState("gpt-4");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Track if initial prompt has been used (to prevent re-sending on new chat)
  const initialPromptUsedRef = useRef<string | null>(null);

  // Ref to ChatHistory for real-time updates
  const chatHistoryRef = useRef<ChatHistoryRef>(null);

  // ===================== CHAT HISTORY STATE =====================
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [showChatHistory] = useState(true);
  const [isFirstMessageOfChat, setIsFirstMessageOfChat] = useState(true);

  // Streaming state
  const [streamingPhase, setStreamingPhase] = useState<'idle' | 'thinking' | 'planning' | 'awaiting_action' | 'responding' | 'generating_design' | 'intelligent_workflow' | 'complete'>('idle');
  const [streamingThinking, setStreamingThinking] = useState<string>('');
  const [streamingResponse, setStreamingResponse] = useState<string>('');

  // Plan state for complex tasks
  const [isComplex, setIsComplex] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<{ summary?: string; steps?: Array<{ step: number; title: string; description: string }> } | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string>('');

  // Generated design state
  const [generatedHtml, setGeneratedHtml] = useState<string>('');
  const [designProgress, setDesignProgress] = useState<number>(0);
  const [isGeneratingDesign, setIsGeneratingDesign] = useState(false);
  const [designResult, setDesignResult] = useState<DesignResult | null>(null);
  const [designTimeTaken, setDesignTimeTaken] = useState<string>('');
  const [useIntelligentWorkflow] = useState(true);

  // ===================== CHAT HISTORY FUNCTIONS =====================
  // Note: Chat loading is now handled by ChatHistory component internally
  // We use chatHistoryRef to add/update chats in real-time

  /**
   * Load a specific chat and its messages
   */
  const loadChat = useCallback(async (chatId: string) => {
    if (!chatId) return;

    setIsLoadingChat(true);
    try {
      console.log('[Assistant] Loading chat:', chatId);
      const chatWithMessages = await getChatWithMessages(chatId);

      // Convert API messages to UI messages
      const uiMessages = chatWithMessages.messages.map(convertToUIMessage);
      setMessages(uiMessages);
      setCurrentChatId(chatId);
      setIsFirstMessageOfChat(false);

      console.log('[Assistant] Loaded chat with', uiMessages.length, 'messages');
    } catch (error) {
      console.error('[Assistant] Failed to load chat:', error);
    } finally {
      setIsLoadingChat(false);
    }
  }, []);

  /**
   * Create a new chat and set it as current
   */
  const createNewChatAndSave = useCallback(async (firstMessage: string): Promise<string | null> => {
    if (!projectId) {
      console.log('[Assistant] No projectId, cannot create chat');
      return null;
    }

    try {
      console.log('[Assistant] Creating new chat for project:', projectId);
      const newChat = await createChat(projectId, firstMessage);

      // Generate smart title
      const smartTitle = generateSmartTitle(firstMessage);

      // Add to chat list IMMEDIATELY with generated title (via ref)
      const chatWithTitle: Chat = {
        ...newChat,
        title: smartTitle,
        lastMessageAt: new Date().toISOString()
      };

      // Use ref to add chat directly to ChatHistory's state
      if (chatHistoryRef.current) {
        chatHistoryRef.current.addChatToList(chatWithTitle);
      }

      setCurrentChatId(newChat.chatId);
      setIsFirstMessageOfChat(false);

      // Update title on backend asynchronously (don't wait)
      updateChatTitle(newChat.chatId, smartTitle).then((updated) => {
        // Update chat in ChatHistory with confirmed title
        if (chatHistoryRef.current) {
          chatHistoryRef.current.updateChatInList(newChat.chatId, { title: updated.title });
        }
      }).catch(err => {
        console.error('[Assistant] Failed to update chat title:', err);
      });

      console.log('[Assistant] Created chat:', newChat.chatId, 'with title:', smartTitle);
      return newChat.chatId;
    } catch (error) {
      console.error('[Assistant] Failed to create chat:', error);
      return null;
    }
  }, [projectId]);

  /**
   * Handle starting a new chat (clears everything)
   */
  const handleNewChat = useCallback(() => {
    console.log('[Assistant] Starting new chat');
    setCurrentChatId(null);
    setMessages([]);
    setStreamingPhase('idle');
    setStreamingThinking('');
    setStreamingResponse('');
    setIsComplex(false);
    setCurrentPlan(null);
    setPendingPrompt('');
    setDesignResult(null);
    setGeneratedHtml('');
    setDesignProgress(0);
    setDesignTimeTaken('');
    setIsFirstMessageOfChat(true);
    // Don't reset initialPromptUsedRef - we want to prevent re-sending the same prompt
  }, []);

  /**
   * Handle selecting a chat from history
   */
  const handleChatSelect = useCallback((chatId: string) => {
    if (chatId === currentChatId) return;

    // Reset state before loading new chat
    setStreamingPhase('idle');
    setStreamingThinking('');
    setStreamingResponse('');
    setIsComplex(false);
    setCurrentPlan(null);
    setPendingPrompt('');
    setDesignResult(null);
    setGeneratedHtml('');

    loadChat(chatId);
  }, [currentChatId, loadChat]);

  /**
   * Handle chat list updates from ChatHistory component (optional callback)
   */
  const handleChatListUpdated = useCallback((_chats: Chat[]) => {
    // ChatHistory manages its own state; this is just a notification callback
    // Could be used for analytics or other purposes in the future
  }, []);

  const handleModelChange = (value: string) => {
    setModel(value);
  };

  // Auto-send initial prompt when Assistant opens - BUT only once per unique prompt
  useEffect(() => {
    if (open && initialPrompt && initialPrompt.trim() && messages.length === 0) {
      // Check if this exact prompt was already used
      if (initialPromptUsedRef.current === initialPrompt) {
        console.log('[Assistant] Initial prompt already used, skipping:', initialPrompt);
        return;
      }

      console.log('[Assistant] Auto-sending initial prompt:', initialPrompt);
      initialPromptUsedRef.current = initialPrompt;
      handleSendMessage(initialPrompt.trim(), model);
    }
  }, [open, initialPrompt, messages.length, model]);

  const handleSendMessage = async (message: string, selectedModel: string, useStructured?: boolean) => {
    if (!message.trim()) return;

    // Create chat on first message if projectId is available
    let chatId = currentChatId;
    if (!chatId && projectId && isFirstMessageOfChat) {
      chatId = await createNewChatAndSave(message.trim());
    }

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

        setMessages(prev => [...prev, aiMessage]);

        const providerMap: Record<string, AIProvider> = {
          'gpt-4': AIProvider.OPENAI,
          'claude-3': AIProvider.CLAUDE,
          'gemini-1.5': AIProvider.GEMINI,
        };
        const provider = providerMap[selectedModel.toLowerCase()] || AIProvider.OPENAI;

        await executeAIStream(
          {
            provider,
            prompt: message.trim(),
          },
          (update) => {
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

      const isComplexRequest = useStructured || shouldUseStructuredResponse(message.trim());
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
        // Reset ALL state for new message
        setStreamingPhase('thinking');
        setStreamingThinking('');
        setStreamingResponse('');
        setIsComplex(false);
        setCurrentPlan(null);
        setPendingPrompt(message.trim());

        // Reset design state
        setDesignResult(null);
        setGeneratedHtml('');
        setDesignProgress(0);
        setDesignTimeTaken('');

        // Build conversation history
        const conversationHistory = messages.map(msg => ({
          role: msg.sender === 'user' ? 'user' as const : 'assistant' as const,
          content: msg.message
        }));

        console.log('[Assistant] Starting new streaming request with', conversationHistory.length, 'previous messages');

        // Get user ID from localStorage (if available) - key is 'userid' not 'userId'
        const userId = localStorage.getItem('userid') || undefined;

        aiResponse = await aiService.getAIResponseStreaming(
          message.trim(),
          selectedModel,
          {
            selectedElement,
            canvasState,
            mode: aiContext.mode,
            prompt: message.trim(),
            conversationHistory,
            // Pass chat persistence fields
            chatId: chatId || undefined,
            userId,
            projectId: projectId || undefined,
          },
          (update) => {
            console.log('[Assistant] Streaming update:', update.phase, 'thinking:', update.thinking?.substring(0, 50));

            if (update.phase === 'thinking' || update.phase === 'thinking_complete') {
              setStreamingPhase('thinking');
              if (update.thinking) {
                setStreamingThinking(update.thinking);
              }
            } else if (update.phase === 'planning') {
              setStreamingPhase('planning');
              setIsComplex(true);
            } else if (update.phase === 'awaiting_action') {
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

        // For complex tasks that await action, STOP HERE
        if (aiResponse.isComplex && aiResponse.plan) {
          console.log('[Assistant] Complex task detected - waiting for user action');
          setIsLoading(false);
          return;
        }

        setStreamingPhase('idle');
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        message: aiResponse.content,
        timestamp: aiResponse.timestamp,
        model: aiResponse.model,
        thinking: 'thinking' in aiResponse ? aiResponse.thinking : undefined,
        structuredResponse: 'structuredResponse' in aiResponse
          ? (aiResponse as any).structuredResponse
          : undefined,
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

  const shouldUseStructuredResponse = (_message: string): boolean => {
    // Currently disabled - all requests go through streaming flow
    return false;
  };

  const shouldUseExecuteWorkflow = (_message: string): boolean => {
    // Currently disabled - all complex tasks go through planning flow
    return false;
  };

  const handleAgenticAction = (action: string, context: any) => {
    if (onAgenticAction) {
      onAgenticAction(action, context);
    }
  };

  // Clear messages when assistant is closed and reopened (only if no projectId)
  useEffect(() => {
    if (!open && !projectId) {
      setMessages([]);
      setCurrentChatId(null);
      setIsFirstMessageOfChat(true);
    }
  }, [open, projectId]);

  // Memoize drawer width calculation
  const drawerWidth = useMemo(() => {
    const baseWidth = 415;
    const historyWidth = showChatHistory && projectId ? 200 : 0;
    return baseWidth + historyWidth;
  }, [showChatHistory, projectId]);

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={open && !isChatFullScreen}
      sx={{
        mr: open ? 5 : 0,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: `${drawerWidth}px`,
          boxSizing: "border-box",
          border: "1px solid #e0e0e0",
          borderRadius: "12px",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
          overflowY: "hidden",
          display: "flex",
          flexDirection: "column",
          top: "70px",
          height: "calc(100vh - 85px)",
          left: isLibraryOpen ? "400px" : "20px",
          position: "fixed",
          background: "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
        },
      }}
    >
      <AssistantHeader onClose={onClose} />
      {isVoiceChatOpen ? (
        <VoiceAssistant />
      ) : (
        <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Chat History Sidebar - Only show if projectId is available */}
          {projectId && showChatHistory && (
            <ChatHistory
              ref={chatHistoryRef}
              projectId={projectId}
              currentChatId={currentChatId}
              onChatSelect={handleChatSelect}
              onNewChat={handleNewChat}
              onChatListUpdated={handleChatListUpdated}
            />
          )}

          {/* Main Chat Area */}
          <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
            {aiContext.mode === 'agentic' ? (
              <AgenticAI
                onAction={handleAgenticAction}
                selectedElement={selectedElement}
                canvasState={canvasState}
              />
            ) : isLoadingChat ? (
              <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                gap: 2,
                background: 'linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%)',
              }}>
                <CircularProgress size={32} sx={{ color: '#2B776E' }} />
                <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, sans-serif' }}>
                  Loading conversation...
                </Typography>
              </Box>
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
                designResult={designResult ? { ...designResult, htmlPages: designResult.htmlPages || [] } : null}
                designTimeTaken={designTimeTaken}
                useIntelligentWorkflow={useIntelligentWorkflow}
                provider={model.toLowerCase().includes('claude') ? AIProvider.CLAUDE : model.toLowerCase().includes('gemini') ? AIProvider.GEMINI : AIProvider.OPENAI}
                lastUserPrompt={pendingPrompt}
                onWorkflowComplete={(pages) => {
                  console.log('[Assistant] Intelligent workflow complete:', pages.length, 'pages');

                  const completionMessage: Message = {
                    id: `completion-${Date.now()}`,
                    sender: 'ai',
                    message: `## 🎉 Design Successfully Completed!\n\nI've designed and implemented your application with production-ready code!\n\n### 📁 Generated Files (${pages.length} pages)\n${pages.map((p: any) => `- ✅ \`${p.fileName}\` - ${p.pageName}`).join('\n')}\n\n### ✨ Key Features Delivered\n- 🎨 Modern React + Tailwind CSS design\n- 📱 Fully responsive layout\n- 🧩 Clean component architecture\n- ⚡ Production-ready code\n\n---\n*Would you like me to make any modifications to the design?*`,
                    timestamp: new Date().toLocaleTimeString(),
                    model: model,
                  };

                  setMessages(prev => [...prev, completionMessage]);
                  setStreamingPhase('complete');
                  setIsLoading(false);
                }}
                chatId={currentChatId}
                projectId={projectId}
                onRunPlan={async () => {
                  console.log('[Assistant] Run plan clicked');

                  if (useIntelligentWorkflow) {
                    console.log('[Assistant] Starting intelligent workflow...');
                    setStreamingPhase('intelligent_workflow');
                    return;
                  }

                  console.log('[Assistant] Starting legacy design generation...');
                  setIsGeneratingDesign(true);
                  setStreamingPhase('generating_design');
                  setDesignProgress(0);
                  setGeneratedHtml('');
                  setDesignResult(null);
                  setDesignTimeTaken('');

                  try {
                    const modelToProvider = (modelName: string): AIProvider => {
                      if (modelName.toLowerCase().includes('claude')) return AIProvider.CLAUDE;
                      if (modelName.toLowerCase().includes('gemini')) return AIProvider.GEMINI;
                      return AIProvider.OPENAI;
                    };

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
                        // Pass chat persistence params for MongoDB
                        chatId: currentChatId || undefined,
                        userId: localStorage.getItem('userid') || undefined,
                        projectId: projectId || undefined,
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
                  if (pendingPrompt) {
                    setStreamingPhase('idle');
                    setIsComplex(false);
                    setCurrentPlan(null);
                    handleSendMessage(pendingPrompt, model);
                  }
                }}
              />
            )}

            {/* Input Footer */}
            <InputFooter
              model={model}
              onModelChange={handleModelChange}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
            />
          </Box>
        </Box>
      )}
    </Drawer>
  );
};

export default Assistant;
