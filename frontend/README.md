# Scopeout - AI-Powered Design Collaboration Tool

A modern design thinking and collaboration platform built with React, TypeScript, and Vite. Features AI-powered assistance with support for OpenAI GPT-4, Claude 3, and Gemini 1.5.

## 🚀 Features

- **AI-Powered Assistant**: Real-time conversations with multiple AI models
- **Agentic AI Actions**: AI can modify and create canvas elements
- **Interactive Canvas**: Drag-and-drop interface for design thinking
- **Multiple AI Models**: Support for GPT-4, Claude 3, and Gemini 1.5
- **Context-Aware AI**: AI understands selected elements and canvas state
- **Real-time Collaboration**: Share and collaborate on design projects

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Framework**: Material-UI (MUI)
- **Canvas**: React Flow
- **AI Integration**: OpenAI, Claude, Gemini APIs
- **State Management**: React Context API
- **Styling**: Emotion (MUI's styling solution)

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd scopeout-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your AI API keys:
   ```env
   VITE_OPENAI_API_KEY=your_openai_api_key_here
   VITE_CLAUDE_API_KEY=your_claude_api_key_here
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

## 🔑 API Keys Setup

### OpenAI
1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Create an account and get your API key
3. Add it to `.env` as `VITE_OPENAI_API_KEY`

### Claude (Anthropic)
1. Visit [Anthropic Console](https://console.anthropic.com/)
2. Create an account and get your API key
3. Add it to `.env` as `VITE_CLAUDE_API_KEY`

### Gemini (Google)
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create an API key
3. Add it to `.env` as `VITE_GEMINI_API_KEY`

## 🎯 Usage

### Ask Mode (Conversational AI)
1. Select an AI model (GPT-4, Claude 3, or Gemini 1.5)
2. Type your question in the assistant
3. Get real AI responses about design thinking, product development, etc.

### Agentic Mode (Action AI)
1. Select an element on the canvas (optional)
2. Switch to Agentic mode in the model selector
3. Describe what you want the AI to do
4. AI takes actions - modifies elements or creates new ones

### Quick Prompt (CTRL+K)
1. Press CTRL+K to open quick prompt
2. Choose mode (Ask or Agentic)
3. Type your prompt and press Enter
4. AI responds or takes actions based on mode

## 🏗️ Project Structure

```
src/
├── components/
│   └── BlankCanvas/
│       ├── Assistant/          # AI assistant components
│       ├── CanvasArea.tsx      # Main canvas component
│       └── ...                 # Other canvas components
├── lib/
│   └── aiService.ts           # AI API integration
├── context/
│   └── UserContext.tsx        # Global state management
└── pages/
    └── blank-canvas/          # Main canvas page
```

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Environment Variables

The application uses the following environment variables:

- `VITE_OPENAI_API_KEY` - OpenAI API key for GPT-4
- `VITE_CLAUDE_API_KEY` - Anthropic API key for Claude 3
- `VITE_GEMINI_API_KEY` - Google API key for Gemini 1.5

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🔒 Security

- API keys are stored in environment variables
- `.env` file is gitignored to prevent accidental commits
- Use `.env.example` as a template for required variables
