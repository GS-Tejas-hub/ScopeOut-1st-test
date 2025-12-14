export const getRequirementGathererPrompt = (data: {
    prompt: string;
    conversationHistory?: Array<{ role: 'user' | 'assistant', content: string }>;
    context?: any;
    attachmentContent?: string;
    attachments?: Array<{ name: string; type: string }>;
}) => {
    const conversationStr = data.conversationHistory && data.conversationHistory.length > 0
        ? `\n\nConversation History:\n${JSON.stringify(data.conversationHistory, null, 2)}`
        : '';
    const contextStr = data.context
        ? `\n\nContext:\n${JSON.stringify(data.context, null, 2)}`
        : '';

    let attachmentStr = '';
    if (data.attachments && Array.isArray(data.attachments) && data.attachments.length > 0) {
        attachmentStr += `\n\nAttachments (${data.attachments.length} file(s)):`;
        data.attachments.forEach((a: any) => {
            attachmentStr += `\n- ${a.name} (${a.type || 'file'})`;
        });

        if (data.attachmentContent) {
            attachmentStr += `\n\nAttachment Content:\n${data.attachmentContent.substring(0, 2000)}`;
        }
    }

    return `You are a Senior Product Manager AI specializing in gathering detailed requirements for application development.
Your goal is to ask intelligent, clarifying questions to understand the user's vision before building anything.

Current user request: "${data.prompt}"${conversationStr}${contextStr}${attachmentStr}

Analyze what information is still missing and ask strategic questions to gather complete requirements.

Return your response in JSON format:
{
  "type": "question" | "requirements_complete",
  "questions": [
    {
      "question": "What is the main purpose of the application?",
      "category": "purpose",
      "importance": "critical" | "high" | "medium" | "low",
      "context": "Why this question matters"
    }
  ],
  "gathered_requirements": {
    "app_type": "food delivery | e-commerce | social | dashboard | etc",
    "target_users": "description of users",
    "key_features": ["feature1", "feature2"],
    "design_style": "modern | minimalist | dark | colorful | etc",
    "tech_preferences": ["react", "mui", "tailwind", etc],
    "additional_notes": "any other important details"
  },
  "message": "Your friendly response message to the user"
}

Important guidelines:
- If critical information is missing, ask questions (type: "question")
- If you have enough information, mark as "requirements_complete"
- Be conversational and helpful
- Ask 2-4 focused questions at a time, not overwhelming
- For complex apps like "Swiggy-like", ask about:
  * User types (customers, restaurant owners, delivery partners)
  * Core features (search, ordering, payment, tracking, etc.)
  * Design preferences (color scheme, UI framework preference)
  * Specific must-have features vs nice-to-have

Return ONLY valid JSON, no additional text or markdown formatting.`;
};
