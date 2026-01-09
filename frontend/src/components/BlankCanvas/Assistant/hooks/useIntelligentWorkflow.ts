import { useState, useCallback, useRef, useEffect } from 'react';
import {
    AIProvider,
    generateQuestions,
    handleSkippedQuestion,
    analyzePages,
    generatePageStream,
    Question,
    QuestionGeneratorResponse,
    PageAnalysisResponse,
    GeneratedPageResponse,
    PageBuildProgress
} from '../../../../api/ai';
import { saveGeneratedApp, GeneratedAppFile } from '../../../../api/chat';


export type WorkflowPhase =
    | 'idle'                 // Initial state
    | 'analyzing_prompt'     // Background: checking what questions to ask
    | 'planning'             // Showing editable plan
    | 'questions'            // Asking questions one by one
    | 'analyzing_pages'      // Determining pages needed
    | 'building'             // Building pages sequentially
    | 'complete'             // All done
    | 'error';               // Something went wrong

export interface EditablePlanStep {
    id: string;
    step: number;
    title: string;
    description: string;
    isEditing?: boolean;
}

export interface PageBuildStatus {
    id: string;
    name: string;
    fileName: string;
    status: 'pending' | 'generating' | 'completed' | 'error';
    progress?: number;
    currentAction?: string;
}

export interface WorkflowState {
    phase: WorkflowPhase;
    originalPrompt: string;

    // Plan state
    plan: {
        summary: string;
        steps: EditablePlanStep[];
    };

    // Question state
    questions: Question[];
    currentQuestionIndex: number;
    collectedAnswers: Record<string, string>;
    analyzedInfo: any;

    // Page building state
    appId: string; // Unique app ID for file saving
    pageAnalysis: PageAnalysisResponse | null;
    pages: PageBuildStatus[];
    currentPageIndex: number;
    generatedPages: GeneratedPageResponse[];
    overallProgress: number;

    // Error state
    error: string | null;
}

const initialState: WorkflowState = {
    phase: 'idle',
    originalPrompt: '',
    plan: {
        summary: '',
        steps: []
    },
    questions: [],
    currentQuestionIndex: 0,
    collectedAnswers: {},
    analyzedInfo: null,
    appId: '',
    pageAnalysis: null,
    pages: [],
    currentPageIndex: 0,
    generatedPages: [],
    overallProgress: 0,
    error: null
};

/**
 * Intelligent Workflow Hook
 * 
 * IMPORTANT: Uses useRef for chatId and projectId to prevent stale closure issues.
 * This ensures that when the workflow saves to MongoDB after building pages,
 * it always uses the current chatId, not a stale value captured in a closure.
 */
export const useIntelligentWorkflow = (
    provider: AIProvider,
    chatId?: string | null,
    projectId?: string | null
) => {
    const [state, setState] = useState<WorkflowState>(initialState);
    const [isProcessing, setIsProcessing] = useState(false);

    // CRITICAL: Use refs to avoid stale closure issues
    // When buildPagesSequentially runs, it needs the CURRENT chatId, not the one
    // that was captured when the function was created
    const chatIdRef = useRef<string | null | undefined>(chatId);
    const projectIdRef = useRef<string | null | undefined>(projectId);
    const providerRef = useRef<AIProvider>(provider);

    // Keep refs in sync with props
    useEffect(() => {
        chatIdRef.current = chatId;
        projectIdRef.current = projectId;
        providerRef.current = provider;
    }, [chatId, projectId, provider]);

    // Reset workflow
    const resetWorkflow = useCallback(() => {
        setState(initialState);
        setIsProcessing(false);
    }, []);

    // Start workflow - analyze prompt and generate questions
    const startWorkflow = useCallback(async (prompt: string) => {
        console.log('[Workflow] Starting with prompt:', prompt.substring(0, 50));

        setState(prev => ({
            ...prev,
            phase: 'analyzing_prompt',
            originalPrompt: prompt,
            error: null
        }));
        setIsProcessing(true);

        try {
            // Step 1: Generate questions based on prompt
            const questionResponse: QuestionGeneratorResponse = await generateQuestions(provider, prompt);

            console.log('[Workflow] Questions generated:', questionResponse.questions.length);

            // Create default plan
            const defaultPlan = {
                summary: questionResponse.summary || `I'll help you build this step by step.`,
                steps: [
                    {
                        id: 'step_1',
                        step: 1,
                        title: '📝 Gather Requirements',
                        description: questionResponse.questions.length > 0
                            ? `Ask ${questionResponse.questions.length} questions to understand your needs: ${questionResponse.questions.slice(0, 2).map(q => q.category).join(', ')}...`
                            : 'Your requirements are clear! Proceeding with design.'
                    },
                    {
                        id: 'step_2',
                        step: 2,
                        title: '🎨 Analyze & Plan Pages',
                        description: 'Determine the pages and components needed for your app'
                    },
                    {
                        id: 'step_3',
                        step: 3,
                        title: '🏗️ Generate Code',
                        description: 'Build each page with production-ready React + Tailwind code'
                    }
                ]
            };

            setState(prev => ({
                ...prev,
                phase: 'planning',
                plan: defaultPlan,
                questions: questionResponse.questions,
                analyzedInfo: questionResponse.analyzedInfo,
                collectedAnswers: {}
            }));
            setIsProcessing(false);

        } catch (error: any) {
            console.error('[Workflow] Error starting workflow:', error);
            setState(prev => ({
                ...prev,
                phase: 'error',
                error: error.message || 'Failed to analyze your request'
            }));
            setIsProcessing(false);
        }
    }, [provider]);

    // Update plan (edit, add, delete steps)
    const updatePlan = useCallback((updatedPlan: { summary: string; steps: EditablePlanStep[] }) => {
        setState(prev => ({
            ...prev,
            plan: updatedPlan
        }));
    }, []);

    // Run plan - starts the question phase
    const runPlan = useCallback(() => {
        console.log('[Workflow] Running plan, questions:', state.questions.length);

        if (state.questions.length > 0) {
            setState(prev => ({
                ...prev,
                phase: 'questions',
                currentQuestionIndex: 0
            }));
        } else {
            // No questions needed, go directly to analyzing pages
            analyzeAndBuild();
        }
    }, [state.questions]);

    // Answer a question
    const answerQuestion = useCallback(async (questionId: string, answer: string) => {
        const question = state.questions.find(q => q.id === questionId);
        if (!question) return;

        console.log('[Workflow] Answer received for:', question.category, '->', answer);

        let finalAnswer = answer;

        // Handle random/AI generated answers
        if (answer.startsWith('__generate_')) {
            setIsProcessing(true);
            try {
                const skipResponse = await handleSkippedQuestion(
                    provider,
                    question.question,
                    question.category,
                    state.originalPrompt,
                    state.collectedAnswers
                );
                finalAnswer = skipResponse.assumedValue;
                console.log('[Workflow] AI generated answer:', finalAnswer);
            } catch (error) {
                finalAnswer = `AI-generated ${question.category}`;
            }
            setIsProcessing(false);
        }

        const newAnswers = {
            ...state.collectedAnswers,
            [question.question]: finalAnswer
        };

        const nextIndex = state.currentQuestionIndex + 1;
        const isComplete = nextIndex >= state.questions.length;

        setState(prev => ({
            ...prev,
            collectedAnswers: newAnswers,
            currentQuestionIndex: nextIndex
        }));

        // If all questions answered, move to analyzing pages
        if (isComplete) {
            setTimeout(() => analyzeAndBuild(newAnswers), 500);
        }
    }, [state, provider]);

    // Skip a question
    const skipQuestion = useCallback(async (questionId: string) => {
        const question = state.questions.find(q => q.id === questionId);
        if (!question) return;

        console.log('[Workflow] Skipping question:', question.category);
        setIsProcessing(true);

        try {
            const skipResponse = await handleSkippedQuestion(
                provider,
                question.question,
                question.category,
                state.originalPrompt,
                state.collectedAnswers
            );

            const newAnswers = {
                ...state.collectedAnswers,
                [question.question]: `${skipResponse.assumedValue} (AI assumed)`
            };

            const nextIndex = state.currentQuestionIndex + 1;
            const isComplete = nextIndex >= state.questions.length;

            setState(prev => ({
                ...prev,
                collectedAnswers: newAnswers,
                currentQuestionIndex: nextIndex
            }));

            if (isComplete) {
                setTimeout(() => analyzeAndBuild(newAnswers), 500);
            }
        } catch (error) {
            console.error('[Workflow] Error handling skip:', error);
            // Continue anyway with a default value
            answerQuestion(questionId, `Skipped - using default`);
        } finally {
            setIsProcessing(false);
        }
    }, [state, provider, answerQuestion]);

    // Analyze pages and start building
    const analyzeAndBuild = useCallback(async (answers?: Record<string, string>) => {
        const finalAnswers = answers || state.collectedAnswers;

        console.log('[Workflow] Analyzing pages with answers:', Object.keys(finalAnswers).length);

        setState(prev => ({
            ...prev,
            phase: 'analyzing_pages',
            collectedAnswers: finalAnswers
        }));
        setIsProcessing(true);

        try {
            // Step 1: Analyze what pages are needed
            const analysis = await analyzePages(provider, state.originalPrompt, finalAnswers);

            console.log('[Workflow] Page analysis complete:', analysis.pages.length, 'pages');

            // Create page build status
            const pageStatuses: PageBuildStatus[] = analysis.pages.map((page, index) => ({
                id: `page_${index}`,
                name: page.name,
                fileName: page.fileName,
                status: 'pending' as const
            }));

            // Generate unique app ID for file saving
            const appId = `${Date.now()}`;

            setState(prev => ({
                ...prev,
                phase: 'building',
                appId,
                pageAnalysis: analysis,
                pages: pageStatuses,
                currentPageIndex: 0,
                generatedPages: [],
                overallProgress: 0
            }));

            // Step 2: Build each page sequentially with the appId
            await buildPagesSequentially(analysis, finalAnswers, appId);

        } catch (error: any) {
            console.error('[Workflow] Error analyzing pages:', error);
            setState(prev => ({
                ...prev,
                phase: 'error',
                error: error.message || 'Failed to analyze required pages'
            }));
        } finally {
            setIsProcessing(false);
        }
    }, [state, provider]);

    // Build pages one by one
    const buildPagesSequentially = async (
        analysis: PageAnalysisResponse,
        answers: Record<string, string>,
        appId: string
    ) => {
        const generatedPages: GeneratedPageResponse[] = [];
        const previouslyBuiltPages: Array<{ name: string; exports: string[] }> = [];

        for (let i = 0; i < analysis.pages.length; i++) {
            const page = analysis.pages[i];

            console.log(`[Workflow] Building page ${i + 1}/${analysis.pages.length}: ${page.name}`);

            // Update status to generating
            setState(prev => ({
                ...prev,
                currentPageIndex: i,
                pages: prev.pages.map((p, idx) =>
                    idx === i
                        ? { ...p, status: 'generating' as const, currentAction: 'Starting...' }
                        : p
                )
            }));

            try {
                const generatedPage = await generatePageStream(
                    {
                        provider: providerRef.current,
                        userPrompt: state.originalPrompt,
                        collectedAnswers: answers,
                        pageInfo: {
                            id: page.id,
                            name: page.name,
                            fileName: page.fileName,
                            purpose: page.purpose,
                            keyComponents: page.keyComponents,
                            priority: page.priority || 'medium'
                        },
                        appContext: {
                            appName: analysis.appName,
                            appId, // Added for file saving
                            designSystem: analysis.designSystem,
                            totalPages: analysis.totalPages,
                            currentPageIndex: i
                        },
                        previouslyBuiltPages
                    },
                    (progress: PageBuildProgress) => {
                        setState(prev => ({
                            ...prev,
                            pages: prev.pages.map((p, idx) =>
                                idx === i
                                    ? { ...p, currentAction: progress.currentAction, progress: progress.progress }
                                    : p
                            ),
                            overallProgress: ((i + (progress.progress || 0) / 100) / analysis.pages.length) * 100
                        }));
                    }
                );

                generatedPages.push(generatedPage);
                previouslyBuiltPages.push({
                    name: generatedPage.pageName,
                    exports: generatedPage.exports
                });

                // Update status to completed
                setState(prev => ({
                    ...prev,
                    pages: prev.pages.map((p, idx) =>
                        idx === i
                            ? { ...p, status: 'completed' as const, currentAction: undefined }
                            : p
                    ),
                    generatedPages: [...prev.generatedPages, generatedPage],
                    overallProgress: ((i + 1) / analysis.pages.length) * 100
                }));

            } catch (error: any) {
                console.error(`[Workflow] Error building ${page.name}:`, error);

                setState(prev => ({
                    ...prev,
                    pages: prev.pages.map((p, idx) =>
                        idx === i
                            ? { ...p, status: 'error' as const, currentAction: error.message }
                            : p
                    )
                }));
            }
        }

        // All pages complete - SAVE TO MONGODB
        console.log('[Workflow] All pages built!', generatedPages.length);

        // Get current values from refs (NOT from closure which may be stale)
        const currentChatId = chatIdRef.current;
        const currentProvider = providerRef.current;

        // Save to MongoDB if we have a chatId
        if (currentChatId && generatedPages.length > 0) {
            try {
                console.log('[Workflow] Saving generated app to MongoDB with chatId:', currentChatId);

                // Convert generated pages to files format
                const files: GeneratedAppFile[] = generatedPages.map(page => ({
                    fileName: page.fileName || `${page.pageName}.tsx`,
                    path: `/${page.fileName || `${page.pageName}.tsx`}`,
                    code: page.code,
                    language: 'tsx',
                    isEntryPoint: page.pageName === 'App' || page.fileName === 'App.tsx'
                }));

                const savedApp = await saveGeneratedApp(currentChatId, {
                    appName: analysis.appName || 'Generated App',
                    description: `Generated ${generatedPages.length} pages based on user requirements`,
                    totalPages: generatedPages.length,
                    files,
                    designSystem: analysis.designSystem,
                    generationMetadata: {
                        provider: currentProvider,
                        model: 'gpt-4o',
                        timeTaken: '', // Could calculate this
                        promptUsed: state.originalPrompt.substring(0, 500)
                    }
                });

                console.log('[Workflow] ✅ Generated app saved to MongoDB:', savedApp.generatedAppId);
            } catch (saveError) {
                console.error('[Workflow] Failed to save generated app to MongoDB:', saveError);
                // Don't fail the workflow just because save failed
            }
        } else {
            console.log('[Workflow] ⚠️ No chatId available, skipping MongoDB save. chatId:', currentChatId);
        }

        setState(prev => ({
            ...prev,
            phase: 'complete',
            overallProgress: 100
        }));
    };

    return {
        state,
        isProcessing,
        startWorkflow,
        updatePlan,
        runPlan,
        answerQuestion,
        skipQuestion,
        resetWorkflow
    };
};

export default useIntelligentWorkflow;
