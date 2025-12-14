export const getDesignerPrompt = (data: {
    prompt: string;
    thinking?: any;
    plan?: any;
    context?: any;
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

    return `You are a Design Orchestrator AI specializing in creating actionable UI/UX designs.
Based on the user's request and the plan, produce detailed, implementable design specifications.${thinkingStr}${planStr}${contextStr}

Original request: "${data.prompt}"

Generate a comprehensive design specification in JSON format:
{
  "design_summary": "<overall design concept and approach>",
  "ui_elements": [
    {
      "name": "<element name>",
      "type": "<button|input|card|navigation|header|footer|sidebar|modal|etc>",
      "description": "<what this element does>",
      "placement": "<where it should be positioned>",
      "styling": "<specific styling notes>"
    }
  ],
  "colorScheme": {
    "primary": "<hex color>",
    "secondary": "<hex color>",
    "accent": "<hex color>",
    "background": "<hex color>",
    "text": "<hex color>",
    "description": "<explanation of color choices>"
  },
  "layout": {
    "type": "<grid|flexbox|card-based|sidebar|etc>",
    "structure": "<description of layout structure>",
    "responsive": "<mobile/tablet/desktop considerations>"
  },
  "components": [
    {
      "name": "<component name>",
      "description": "<what it does>",
      "props": ["<prop1>", "<prop2>"],
      "usage": "<when and how to use>"
    }
  ],
  "interactions": [
    {
      "element": "<which element>",
      "action": "<click|hover|scroll|etc>",
      "result": "<what happens>",
      "animation": "<transition or animation details>"
    }
  ],
  "accessibility": [
    "<accessibility consideration 1>",
    "<accessibility consideration 2>"
  ],
  "implementation_notes": "<specific technical implementation suggestions>",
  "preview_text": "<a detailed description that can be used to visualize the design>"
}

Important: Return ONLY valid JSON, no additional text or markdown formatting. Focus on actionable, implementable design elements with specific details.`;
};

