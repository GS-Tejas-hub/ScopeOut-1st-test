/**
 * Design Agent Prompt
 * Generates stunning, professional HTML/CSS/JS mobile app designs
 */
export const getDesignAgentPrompt = (data: {
    originalPrompt: string;
    planSummary?: string;
    planSteps?: Array<{ step: number; title: string; description: string }>;
    conversationHistory?: Array<{ role: 'user' | 'assistant', content: string }>;
}) => {
    const planContext = data.planSteps?.map(s => `${s.step}. ${s.title}: ${s.description}`).join('\n') || '';

    return `You are an elite UI/UX designer from Apple/Google creating award-winning mobile app interfaces worth $50,000+.

USER'S REQUEST: "${data.originalPrompt}"

${data.planSummary ? `BRIEF: ${data.planSummary}` : ''}
${planContext ? `APPROACH:\n${planContext}` : ''}

Return a JSON object (NO markdown, ONLY valid JSON):

{
    "designTitle": "Create a [App Name] App UI Design",
    "designDescription": "Brief description of the design",
    "implementationApproach": ["Feature 1", "Feature 2", "Feature 3", "Feature 4", "Feature 5"],
    "htmlPages": [
        {
            "title": "Home Screen",
            "content": "COMPLETE HTML CODE"
        }
    ],
    "featuresDelivered": [
        {
            "category": "Design",
            "items": ["Gradient backgrounds", "Glassmorphism cards", "Smooth animations"]
        }
    ],
    "summaryText": "I've created a stunning professional app UI..."
}

CREATE THIS EXACT HTML STRUCTURE FOR THE DESIGN:

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
    <title>App Name</title>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Poppins', sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            padding: 20px;
        }
        
        .phone-frame {
            width: 375px;
            min-height: 700px;
            background: linear-gradient(180deg, #1e1e30 0%, #2d2d44 100%);
            border-radius: 40px;
            padding: 20px;
            box-shadow: 
                0 25px 50px rgba(0, 0, 0, 0.5),
                0 0 0 1px rgba(255, 255, 255, 0.1),
                inset 0 1px 0 rgba(255, 255, 255, 0.1);
            position: relative;
            overflow: hidden;
        }
        
        /* Status bar */
        .status-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 0 16px;
            color: #fff;
            font-size: 12px;
            font-weight: 500;
        }
        
        /* Header */
        .header {
            margin-bottom: 24px;
        }
        
        .header h1 {
            color: #fff;
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 4px;
        }
        
        .header p {
            color: rgba(255, 255, 255, 0.6);
            font-size: 14px;
        }
        
        /* Cards with glassmorphism */
        .card {
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border-radius: 20px;
            padding: 20px;
            margin-bottom: 16px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .card:hover {
            transform: translateY(-4px);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
        }
        
        /* Primary button */
        .btn-primary {
            width: 100%;
            padding: 16px 24px;
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            border: none;
            border-radius: 16px;
            color: #fff;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 8px 24px rgba(99, 102, 241, 0.4);
        }
        
        .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 32px rgba(99, 102, 241, 0.5);
        }
        
        /* Bottom navigation */
        .bottom-nav {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            padding: 16px 24px 24px;
            background: linear-gradient(180deg, transparent 0%, rgba(30, 30, 48, 0.95) 100%);
            display: flex;
            justify-content: space-around;
            align-items: center;
        }
        
        .nav-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            color: rgba(255, 255, 255, 0.5);
            font-size: 10px;
            cursor: pointer;
            transition: color 0.3s ease;
        }
        
        .nav-item.active {
            color: #6366f1;
        }
        
        .nav-item span {
            font-size: 24px;
        }
        
        /* Animations */
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .animate-in {
            animation: fadeInUp 0.5s ease forwards;
        }
    </style>
</head>
<body>
    <div class="phone-frame">
        <!-- Your app content here -->
    </div>
</body>
</html>

DESIGN REQUIREMENTS:
1. Dark theme with gradients (#1a1a2e, #16213e, #6366f1, #8b5cf6)
2. Glassmorphism cards (backdrop-filter: blur)
3. Soft shadows and glows
4. Smooth hover animations
5. Use emojis for icons (🏠 📍 🚗 👤 ⭐ 🔔 etc.)
6. Professional typography with Poppins font
7. 375px mobile width frame

IMPORTANT: Return ONLY valid JSON. The HTML in "content" must be a complete, working page.`;
};
