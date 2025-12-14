export const getThinkerPrompt = (data: {
    prompt: string;
    context?: any;
    attachmentContent?: string;
    attachments?: Array<{ name: string; type: string }>;
}) => {
    let contextStr = '';
    if (data.context) {
        contextStr = `\n\nContext:\n${JSON.stringify(data.context, null, 2)}`;
    }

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

    return `You are Scopeout Assistant, a reasoning orchestrator.
Analyze the user's intent and context, and think out loud (internally) to understand what needs to be achieved.

User prompt: "${data.prompt}"${contextStr}${attachmentStr}

Return a short summary of reasoning in JSON format:
{
  "intent": "<analyze | plan | design | solve | persona | clarify>",
  "reasoning": "<what the user actually wants>",
  "nextStep": "<plan | execute | clarify>"
}

Important: Return ONLY valid JSON, no additional text or markdown formatting. If attachments are provided, consider their content in your reasoning.`;
};

