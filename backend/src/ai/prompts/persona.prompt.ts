export const getPersonaPrompt = (data: {
    prompt: string;
    thinking?: any;
    plan?: any;
    context?: any;
    attachmentContent?: string;
    attachments?: Array<{ name: string; type: string }>;
}) => {
    const thinkingStr = data.thinking
        ? `\n\nIntent Analysis:\n${JSON.stringify(data.thinking, null, 2)}`
        : '';
    const planStr = data.plan
        ? `\n\nExecution Plan:\n${JSON.stringify(data.plan, null, 2)}`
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

    return `You are a Persona Creator AI.
Based on the user's request, create a detailed persona profile.${thinkingStr}${planStr}${contextStr}${attachmentStr}

Original request: "${data.prompt}"

Generate a comprehensive persona in JSON format:
{
  "name": "<persona name>",
  "role": "<primary role or title>",
  "traits": ["<trait1>", "<trait2>", "<trait3>"],
  "goals": ["<goal1>", "<goal2>", "<goal3>"],
  "background": "<detailed background story and context>"
}

Important: Return ONLY valid JSON, no additional text or markdown formatting. Make the persona realistic and detailed. If attachments are provided, use their content to inform the persona creation.`;
};

