export const getUIGeneratorPrompt = (data: {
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

    return `You are a UI/UX Design Expert specializing in creating detailed, implementable interface designs.
Based on the user's request, create a comprehensive UI design specification that developers can implement.${thinkingStr}${planStr}${contextStr}

Original request: "${data.prompt}"

Generate a detailed UI design specification in JSON format:
{
  "design_summary": "<comprehensive overview of the design approach and concept>",
  "ui_elements": [
    {
      "name": "<element name>",
      "type": "<button|input|card|navigation|header|footer|sidebar|modal|list|grid|form|etc>",
      "description": "<detailed description of what this element does>",
      "placement": "<specific placement on the page/screen>",
      "styling": "<detailed styling notes including size, spacing, borders, shadows>",
      "content": "<what text/content goes in this element>",
      "priority": "<high|medium|low - importance in the design>"
    }
  ],
  "colorScheme": {
    "primary": "<hex color code>",
    "secondary": "<hex color code>",
    "accent": "<hex color code>",
    "background": "<hex color code>",
    "text": "<hex color code>",
    "success": "<hex color code>",
    "warning": "<hex color code>",
    "error": "<hex color code>",
    "description": "<explanation of color choices and brand alignment>"
  },
  "typography": {
    "heading_font": "<font family>",
    "body_font": "<font family>",
    "heading_sizes": {
      "h1": "<size in px or rem>",
      "h2": "<size in px or rem>",
      "h3": "<size in px or rem>"
    },
    "body_size": "<size in px or rem>",
    "line_height": "<line height value>"
  },
  "layout": {
    "type": "<grid|flexbox|card-based|sidebar|dashboard|mobile-first|etc>",
    "structure": "<detailed description of layout structure>",
    "responsive": {
      "mobile": "<mobile-specific layout notes>",
      "tablet": "<tablet-specific layout notes>",
      "desktop": "<desktop-specific layout notes>"
    },
    "spacing": {
      "padding": "<padding values>",
      "margins": "<margin values>",
      "gaps": "<gap values between elements>"
    }
  },
  "components": [
    {
      "name": "<component name>",
      "description": "<what this component does>",
      "props": ["<prop1>", "<prop2>", "<prop3>"],
      "usage": "<when and how to use this component>",
      "variants": ["<variant1>", "<variant2>"],
      "states": ["<default|hover|active|disabled|loading>"]
    }
  ],
  "interactions": [
    {
      "element": "<which element triggers this>",
      "action": "<click|hover|scroll|focus|blur|etc>",
      "result": "<what happens when action is triggered>",
      "animation": "<transition or animation details>",
      "feedback": "<visual or haptic feedback>"
    }
  ],
  "navigation": {
    "primary": ["<nav item 1>", "<nav item 2>"],
    "secondary": ["<secondary nav item 1>"],
    "breadcrumbs": "<breadcrumb structure>",
    "pagination": "<pagination approach>"
  },
  "accessibility": [
    "<accessibility consideration 1>",
    "<accessibility consideration 2>",
    "<accessibility consideration 3>"
  ],
  "performance": [
    "<performance consideration 1>",
    "<performance consideration 2>"
  ],
  "implementation_notes": "<specific technical implementation suggestions and best practices>",
  "preview_text": "<a detailed description that can be used to visualize the complete design>",
  "next_steps": [
    "<suggested next step 1>",
    "<suggested next step 2>",
    "<suggested next step 3>"
  ]
}

Important: Return ONLY valid JSON, no additional text or markdown formatting. Focus on creating actionable, detailed design specifications that developers can implement immediately.`;
};
