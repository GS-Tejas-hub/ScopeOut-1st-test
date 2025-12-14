export const getPlannerPrompt = (data: {
    prompt: string;
    thinking?: any;
    context?: any;
    attachmentContent?: string;
    attachments?: Array<{ name: string; type: string }>;
}) => {
    const thinkingStr = data.thinking
        ? `\n\nBased on the analysis:\n${JSON.stringify(data.thinking, null, 2)}`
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

    return `You are Scopeout Planner AI.
User wants to ${data.thinking?.intent || 'complete a task'}. Generate a structured plan with clear, actionable steps.${thinkingStr}${contextStr}${attachmentStr}

Return a structured plan in JSON format:
{
  "plan": [
    {
      "step": 1,
      "title": "<step title>",
      "desc": "<detailed description of what needs to be done>"
    },
    {
      "step": 2,
      "title": "<step title>",
      "desc": "<detailed description of what needs to be done>"
    }
  ]
}

Important: Return ONLY valid JSON, no additional text or markdown formatting. Make sure the plan is actionable and comprehensive. If attachments are provided, incorporate their content into the planning.`;
};

