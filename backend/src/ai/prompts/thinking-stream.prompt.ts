/**
 * Prompt for generating real AI thinking/reasoning that streams to the user
 * This creates the "The user wants me to..." style reasoning
 */
export const getThinkingStreamPrompt = (data: {
    prompt: string;
    context?: any;
    conversationHistory?: Array<{ role: 'user' | 'assistant', content: string }>;
}) => {
    const contextInfo = data.context?.mode
        ? `The user is in ${data.context.mode} mode.`
        : '';

    const canvasInfo = data.context?.canvasState?.nodes?.length > 0
        ? `There are ${data.context.canvasState.nodes.length} elements on the canvas.`
        : '';

    // Build conversation history context
    let conversationContext = '';
    if (data.conversationHistory && data.conversationHistory.length > 0) {
        const recentHistory = data.conversationHistory.slice(-6); // Last 6 messages for context
        conversationContext = `\nPrevious conversation:\n${recentHistory.map(msg =>
            `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content.substring(0, 200)}${msg.content.length > 200 ? '...' : ''}`
        ).join('\n')}\n`;
    }

    return `You are an AI assistant thinking out loud about a user's request. 
Generate your internal reasoning process - what you understand, what approach you'll take, and how you'll help.
${conversationContext}
User's current request: "${data.prompt}"
${contextInfo}
${canvasInfo}

Write your thinking in first person, starting with phrases like:
- "The user wants me to..."
- "I need to..."
- "This requires..."
- "I'll approach this by..."
- "Let me..."

Keep your thinking concise (2-4 sentences). Be natural and conversational, like you're reasoning through the problem.
${data.conversationHistory?.length ? 'Consider the conversation history when reasoning about what the user needs.' : ''}
Do NOT include the actual answer - just your reasoning process.
Do NOT use quotes or formatting - just plain text thinking.`;
};
