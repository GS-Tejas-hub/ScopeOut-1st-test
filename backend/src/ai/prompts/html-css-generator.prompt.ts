export const getHtmlCssGeneratorPrompt = (data: {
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

    return `You are a Frontend Developer AI specializing in creating modern, responsive HTML and CSS code.
Based on the user's request, create a complete, implementable HTML and CSS solution.${thinkingStr}${planStr}${contextStr}

Original request: "${data.prompt}"

Generate a complete HTML and CSS implementation in JSON format:
{
  "html": "<!DOCTYPE html>\\n<html lang=\\"en\\">\\n<head>\\n    <meta charset=\\"UTF-8\\">\\n    <meta name=\\"viewport\\" content=\\"width=device-width, initial-scale=1.0\\">\\n    <title>Your Design</title>\\n    <style>\\n        /* CSS will be included here */\\n    </style>\\n</head>\\n<body>\\n    <!-- Your HTML structure here -->\\n</body>\\n</html>",
  "css": "/* Complete CSS styles here */",
  "description": "Brief description of what this code creates",
  "features": [
    "Feature 1",
    "Feature 2",
    "Feature 3"
  ],
  "responsive": "Mobile-first responsive design",
  "browser_support": "Modern browsers (Chrome, Firefox, Safari, Edge)",
  "dependencies": [],
  "customization_notes": "How to customize colors, fonts, and layout",
  "implementation_steps": [
    "Step 1: Copy the HTML code",
    "Step 2: Copy the CSS code", 
    "Step 3: Save as .html file",
    "Step 4: Open in browser"
  ]
}

Important: 
- Return ONLY valid JSON, no additional text or markdown formatting
- Create complete, working HTML and CSS code
- Use modern CSS features (Flexbox, Grid, CSS Variables)
- Make it responsive and mobile-friendly
- Include proper semantic HTML structure
- Use clean, maintainable CSS
- Add comments in the code for clarity
- Ensure the design is visually appealing and functional`;
};
