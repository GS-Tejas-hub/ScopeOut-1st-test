/**
 * Prompt for determining if a task is complex and generating a plan
 */

export const getComplexityCheckPrompt = (data: {
    prompt: string;
    thinking: string;
}) => {
    return `Based on the user's request and the thinking analysis, determine if this is a complex task that requires a step-by-step plan.

User request: "${data.prompt}"

Thinking analysis: "${data.thinking}"

A task is COMPLEX if it requires:
- Building or creating something with multiple components
- Designing UI/UX with multiple screens or pages
- Implementing multiple features
- Multi-step processes
- Code generation or app development
- System architecture or planning

A task is SIMPLE if it is:
- A greeting or casual conversation
- A simple question with a direct answer
- Asking for information or explanation
- Single-step requests

Respond with ONLY a JSON object (no markdown, no code blocks):
{
    "isComplex": true or false,
    "reason": "brief explanation why"
}`;
};

export const getPlanGenerationPrompt = (data: {
    prompt: string;
    thinking: string;
    context?: any;
}) => {
    let contextStr = '';
    if (data.context) {
        contextStr = `\nContext: ${JSON.stringify(data.context)}`;
    }

    return `Based on the user's request and analysis, create a detailed step-by-step plan to accomplish this task.

User request: "${data.prompt}"

Thinking analysis: "${data.thinking}"${contextStr}

Create a comprehensive plan with clear, actionable steps. Each step should be specific and achievable.

Respond with ONLY a JSON object (no markdown, no code blocks):
{
    "summary": "Brief one-line summary of what will be achieved",
    "steps": [
        {
            "step": 1,
            "title": "Short title for this step",
            "description": "Detailed description of what will be done in this step"
        },
        {
            "step": 2,
            "title": "Short title for this step",
            "description": "Detailed description of what will be done in this step"
        }
    ]
}

Generate between 4-8 steps depending on complexity. Make steps specific and actionable.`;
};
