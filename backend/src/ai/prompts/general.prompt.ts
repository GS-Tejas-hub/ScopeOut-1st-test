export const getGeneralPrompt = (data: {
    prompt: string;
    context?: any;
    attachmentContent?: string;
    attachments?: Array<{ name: string; type: string }>;
    conversationHistory?: Array<{ role: 'user' | 'assistant', content: string }>;
}) => {
    const context = data.context || {};

    // Format context in a readable way for the AI
    let contextStr = '';

    if (context.mode) {
        contextStr += `\nMode: ${context.mode === 'agentic' ? 'Agentic (the user wants you to take actions on their canvas)' : 'Ask (the user wants information or answers)'}`;
    }

    if (context.selectedElement) {
        const element = context.selectedElement;
        contextStr += `\nSelected Element: ${element.type || 'Unknown'}`;
        if (element.data?.title) {
            contextStr += ` - "${element.data.title}"`;
        }
        if (element.data?.content) {
            contextStr += `\n  Content: ${typeof element.data.content === 'string' ? element.data.content.substring(0, 200) : 'Complex content'}`;
        }
    } else {
        contextStr += `\nSelected Element: None`;
    }

    if (context.canvasState) {
        const nodeCount = context.canvasState.nodes?.length || 0;
        const edgeCount = context.canvasState.edges?.length || 0;
        if (nodeCount > 0 || edgeCount > 0) {
            contextStr += `\nCanvas State: ${nodeCount} element(s), ${edgeCount} connection(s)`;
        }
    }

    // Enhanced attachment handling
    let attachmentStr = '';
    if (data.attachments && Array.isArray(data.attachments) && data.attachments.length > 0) {
        attachmentStr += `\n\nAttachments (${data.attachments.length} file(s)):`;
        data.attachments.forEach((a: any) => {
            attachmentStr += `\n- ${a.name} (${a.type || 'file'})`;
        });

        if (data.attachmentContent) {
            attachmentStr += `\n\nAttachment Content:\n${data.attachmentContent.substring(0, 3000)}`;
        }
    }

    // Build conversation history context for session-based memory
    let conversationStr = '';
    if (data.conversationHistory && data.conversationHistory.length > 0) {
        const recentHistory = data.conversationHistory.slice(-8); // Last 8 messages for context
        conversationStr = `\n\nConversation History:\n${recentHistory.map(msg =>
            `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content.substring(0, 300)}${msg.content.length > 300 ? '...' : ''}`
        ).join('\n')}`;
    }

    // Remove duplicate prompt from context
    const cleanContext = { ...context };
    delete cleanContext.prompt;

    // Determine if this is a design/product context or general question
    const hasDesignContext = context.canvasState || context.selectedElement ||
        (context.mode === 'agentic') ||
        data.prompt.toLowerCase().match(/design|create.*ui|build.*interface|wireframe|mockup|prototype|layout|make.*app|build.*app|create.*app/i);

    const systemPrompt = hasDesignContext
        ? `You are Scopeout Assistant, an intelligent AI assistant helping users with design thinking, product development, and canvas-based workflows.
${conversationStr}
User's current question: "${data.prompt}"${contextStr}${attachmentStr}

${data.conversationHistory?.length ? 'Use the conversation history to provide contextual and relevant responses. Remember what the user has said before.' : ''}
Provide a helpful, clear, and concise response to the user's query. If attachments are provided, use their content to inform your response.`
        : `You are Scopeout Assistant, a helpful and knowledgeable AI assistant capable of answering a wide variety of questions.
${conversationStr}
User's current question: "${data.prompt}"${contextStr}${attachmentStr}

${data.conversationHistory?.length ? 'Use the conversation history to provide contextual and relevant responses. Remember what the user has said before.' : ''}
Answer the user's question directly and helpfully. Provide a natural, informative response. If the question requires real-time data that you don't have access to (like current weather, live stock prices, etc.), explain this clearly and suggest reliable sources where they can find that information. Otherwise, answer the question to the best of your knowledge. If attachments are provided, use their content to inform your response.`;

    return systemPrompt;
};

