
export enum AIProvider {
    OPENAI = 'openai',
    CLAUDE = 'claude',
    GEMINI = 'gemini',
}

export interface ProcessAiRequest {
    provider: AIProvider;
    prompt: string;
    context?: any;
    conversation_history?: Array<{ role: 'user' | 'assistant', content: string }>;
}

export interface ProcessAiResponse {
    intent?: string;
    thinking?: any; // Can be structured ThinkingResult or raw thinking text string
    plan?: {
        summary?: string;
        steps?: Array<{
            step: number;
            title: string;
            description: string;
        }>;
    };
    design?: any;
    html_css?: any;
    requirements?: any;
    react_ui?: any;
    persona?: any;
    response?: string;
    isComplex?: boolean;
    phase?: 'thinking' | 'thinking_complete' | 'gathering_requirements' | 'planning' | 'planning_complete' | 'responding' | 'executing' | 'complete' | 'awaiting_action';
    conversation_context?: Array<{ role: 'user' | 'assistant', content: string }>;
}

/**
 * Streaming callback type for real-time updates
 */
export type StreamingCallback = (data: ProcessAiResponse) => void;

/**
 * Calls the backend AI API with Server-Sent Events streaming
 * Uses fetch with SSE since EventSource doesn't support POST or custom headers
 * Accepts a callback for real-time updates during streaming
 */
export const processAIStreamWithCallback = async (
    request: ProcessAiRequest,
    onUpdate: StreamingCallback
): Promise<ProcessAiResponse> => {
    const token = localStorage.getItem("token");
    const baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:8000";

    if (!token) {
        return Promise.reject(new Error('Authentication required. Please log in to use AI features.'));
    }

    return new Promise((resolve, reject) => {
        fetch(`${baseURL}/ai/process`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(request),
        })
            .then(async response => {
                // Check for errors before trying to read the stream
                if (!response.ok) {
                    // Handle 401 specifically - authentication failed
                    if (response.status === 401) {
                        let errorMessage = 'Authentication failed. Please log in again.';
                        try {
                            const contentType = response.headers.get('content-type');
                            if (contentType && contentType.includes('application/json')) {
                                const errorData = await response.json();
                                errorMessage = errorData.message || errorData.error || errorMessage;
                            } else {
                                const text = await response.text();
                                if (text) {
                                    const match = text.match(/data:\s*({[^}]*"error"[^}]*})/);
                                    if (match) {
                                        try {
                                            const errorData = JSON.parse(match[1]);
                                            errorMessage = errorData.error || errorData.message || errorMessage;
                                        } catch (e) {
                                            // If parsing fails, use default
                                        }
                                    }
                                }
                            }
                        } catch (e) {
                            console.error('Error reading 401 response:', e);
                        }
                        reject(new Error(errorMessage));
                        return;
                    }
                    // Handle other HTTP errors
                    let errorMessage = `Request failed with status code ${response.status}`;
                    try {
                        const contentType = response.headers.get('content-type');
                        if (contentType && contentType.includes('application/json')) {
                            const errorData = await response.json();
                            errorMessage = errorData.message || errorData.error || errorMessage;
                        } else {
                            const text = await response.text();
                            if (text) {
                                const match = text.match(/data:\s*({[^}]*"error"[^}]*})/);
                                if (match) {
                                    try {
                                        const errorData = JSON.parse(match[1]);
                                        errorMessage = errorData.error || errorData.message || errorMessage;
                                    } catch (e) {
                                        errorMessage = text.substring(0, 200) || errorMessage;
                                    }
                                } else {
                                    errorMessage = text.substring(0, 200) || errorMessage;
                                }
                            }
                        }
                    } catch (e) {
                        console.error('Error reading error response:', e);
                    }
                    reject(new Error(errorMessage));
                    return;
                }

                const reader = response.body?.getReader();
                const decoder = new TextDecoder();
                let buffer = '';
                let finalResponse: ProcessAiResponse | null = null;
                let timeoutId: NodeJS.Timeout | null = null;
                let isResolved = false;

                if (!reader) {
                    reject(new Error('No reader available'));
                    return;
                }

                const processChunk = (chunk: string) => {
                    buffer += chunk;
                    // SSE format is: "data: {json}\n\n" or "data: {json}\n"
                    const parts = buffer.split('\n\n');
                    // Keep the last part in buffer (might be incomplete)
                    const completeMessages = parts.slice(0, -1);
                    buffer = parts[parts.length - 1] || '';

                    for (const message of completeMessages) {
                        const trimmed = message.trim();
                        if (!trimmed || trimmed.startsWith(':')) {
                            continue; // Skip empty lines and comments
                        }

                        // Handle multiple lines that might be in one message
                        const lines = trimmed.split('\n');
                        for (const line of lines) {
                            if (line.startsWith('data: ')) {
                                const data = line.slice(6).trim(); // Remove 'data: ' prefix

                                if (data === '[DONE]') {
                                    // Clear timeout when stream is done
                                    if (timeoutId) {
                                        clearTimeout(timeoutId);
                                        timeoutId = null;
                                    }

                                    if (!isResolved) {
                                        isResolved = true;
                                        if (finalResponse) {
                                            console.log('SSE Stream complete, final response:', finalResponse);
                                            resolve(finalResponse);
                                        } else {
                                            reject(new Error('No response received'));
                                        }
                                    }
                                    return;
                                }

                                if (!data) continue; // Skip empty data lines

                                try {
                                    const parsed = JSON.parse(data);
                                    console.log('SSE chunk received:', parsed);

                                    if (parsed.error) {
                                        console.error('SSE error response:', parsed.error);
                                        reject(new Error(parsed.error));
                                        return;
                                    }

                                    // Merge the new data with existing response
                                    finalResponse = { ...finalResponse, ...parsed } as ProcessAiResponse;

                                    // Call the callback with the updated response for real-time UI updates
                                    if (onUpdate && finalResponse) {
                                        onUpdate(finalResponse);
                                    }

                                    // Log phase changes for debugging
                                    if (parsed.phase && parsed.phase !== finalResponse.phase) {
                                        console.log(`Phase changed: ${finalResponse.phase} -> ${parsed.phase}`);
                                    }
                                } catch (error) {
                                    console.error('Error parsing SSE data:', error, 'Raw data:', data);
                                    // If JSON parse fails, might be partial - keep in buffer for next chunk
                                    if (!buffer.includes('data: ')) {
                                        buffer = line + '\n' + buffer;
                                    }
                                }
                            }
                        }
                    }
                };

                const readStream = async () => {
                    try {
                        while (true) {
                            const { done, value } = await reader.read();

                            if (done) {
                                // Clear timeout if stream completes
                                if (timeoutId) {
                                    clearTimeout(timeoutId);
                                    timeoutId = null;
                                }

                                if (!isResolved) {
                                    isResolved = true;
                                    if (finalResponse) {
                                        resolve(finalResponse);
                                    } else {
                                        reject(new Error('Stream ended without response'));
                                    }
                                }
                                break;
                            }

                            const chunk = decoder.decode(value, { stream: true });
                            processChunk(chunk);
                        }
                    } catch (error) {
                        // Clear timeout on error
                        if (timeoutId) {
                            clearTimeout(timeoutId);
                            timeoutId = null;
                        }
                        if (!isResolved) {
                            isResolved = true;
                            reject(error);
                        }
                    }
                };

                readStream();

                // Timeout after 120 seconds - only fire if not already resolved
                timeoutId = setTimeout(() => {
                    if (!isResolved) {
                        isResolved = true;
                        if (finalResponse) {
                            resolve(finalResponse);
                        } else {
                            reject(new Error('Request timeout'));
                        }
                    }
                }, 120000);
            })
            .catch(reject);
    });
};

/**
 * Calls the backend AI API with Server-Sent Events streaming
 * Uses fetch with SSE since EventSource doesn't support POST or custom headers
 * Returns a promise that resolves with the final response
 */
export const processAIStream = async (
    request: ProcessAiRequest
): Promise<ProcessAiResponse> => {
    return processAIStreamWithCallback(request, () => { });
};

/**
 * Call backend AI API
 */
export const processAI = async (
    request: ProcessAiRequest
): Promise<ProcessAiResponse> => {
    return processAIStream(request);
};

/**
 * Execute AI prompt following the simple boilerplate pattern
 * Returns: { thinking, plan, executedSteps }
 */
export interface ExecuteAiRequest {
    provider: AIProvider;
    prompt: string;
}

export interface ExecuteAiResponse {
    thinking?: string;
    plan?: Array<{
        title: string;
        desc: string;
    }>;
    executedSteps?: Array<{
        step: {
            title: string;
            desc: string;
        };
        output: string;
    }>;
    phase?: 'thinking' | 'planning' | 'executing' | 'complete';
    currentStep?: number;
    totalSteps?: number;
    error?: string;
}

/**
 * Streaming callback type for execute endpoint
 */
export type ExecuteStreamingCallback = (data: ExecuteAiResponse & { phase?: 'thinking' | 'planning' | 'executing' | 'complete'; currentStep?: number; totalSteps?: number }) => void;

/**
 * Execute AI prompt with streaming support
 * Uses Server-Sent Events to stream progress updates
 */
export const executeAIStream = async (
    request: ExecuteAiRequest,
    onUpdate: ExecuteStreamingCallback
): Promise<ExecuteAiResponse> => {
    const token = localStorage.getItem("token");
    const baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:8000";

    if (!token) {
        return Promise.reject(new Error('Authentication required. Please log in to use AI features.'));
    }

    return new Promise((resolve, reject) => {
        fetch(`${baseURL}/ai/execute`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(request),
        })
            .then(async response => {
                if (!response.ok) {
                    if (response.status === 401) {
                        reject(new Error('Authentication failed. Please log in again.'));
                        return;
                    }
                    const errorData = await response.json().catch(() => ({ message: `Request failed with status ${response.status}` }));
                    reject(new Error(errorData.message || errorData.error || `Request failed with status ${response.status}`));
                    return;
                }

                const reader = response.body?.getReader();
                const decoder = new TextDecoder();
                let buffer = '';
                let finalResponse: ExecuteAiResponse | null = null;
                let timeoutId: NodeJS.Timeout | null = null;
                let isResolved = false;

                if (!reader) {
                    reject(new Error('No reader available'));
                    return;
                }

                const processChunk = (chunk: string) => {
                    buffer += chunk;
                    const parts = buffer.split('\n\n');
                    const completeMessages = parts.slice(0, -1);
                    buffer = parts[parts.length - 1] || '';

                    for (const message of completeMessages) {
                        const trimmed = message.trim();
                        if (!trimmed || trimmed.startsWith(':')) {
                            continue;
                        }

                        const lines = trimmed.split('\n');
                        for (const line of lines) {
                            if (line.startsWith('data: ')) {
                                const data = line.slice(6).trim();

                                if (data === '[DONE]') {
                                    if (timeoutId) {
                                        clearTimeout(timeoutId);
                                        timeoutId = null;
                                    }
                                    if (!isResolved) {
                                        isResolved = true;
                                        if (finalResponse) {
                                            resolve(finalResponse);
                                        } else {
                                            reject(new Error('No response received'));
                                        }
                                    }
                                    return;
                                }

                                if (!data) continue;

                                try {
                                    const parsed = JSON.parse(data);
                                    console.log('Execute SSE chunk received:', parsed);

                                    if (parsed.error) {
                                        console.error('Execute SSE error response:', parsed.error);
                                        reject(new Error(parsed.error));
                                        return;
                                    }

                                    // Merge the new data with existing response
                                    finalResponse = { ...finalResponse, ...parsed } as ExecuteAiResponse;

                                    // Call the callback with the updated response for real-time UI updates
                                    if (onUpdate && finalResponse) {
                                        onUpdate(finalResponse as ExecuteAiResponse & { phase?: string; currentStep?: number; totalSteps?: number });
                                    }
                                } catch (error) {
                                    console.error('Error parsing Execute SSE data:', error, 'Raw data:', data);
                                    if (!buffer.includes('data: ')) {
                                        buffer = line + '\n' + buffer;
                                    }
                                }
                            }
                        }
                    }
                };

                const readStream = async () => {
                    try {
                        while (true) {
                            const { done, value } = await reader.read();

                            if (done) {
                                if (timeoutId) {
                                    clearTimeout(timeoutId);
                                    timeoutId = null;
                                }
                                if (!isResolved) {
                                    isResolved = true;
                                    if (finalResponse) {
                                        resolve(finalResponse);
                                    } else {
                                        reject(new Error('Stream ended without response'));
                                    }
                                }
                                break;
                            }

                            const chunk = decoder.decode(value, { stream: true });
                            processChunk(chunk);
                        }
                    } catch (error) {
                        if (timeoutId) {
                            clearTimeout(timeoutId);
                            timeoutId = null;
                        }
                        if (!isResolved) {
                            isResolved = true;
                            reject(error);
                        }
                    }
                };

                readStream();

                // Timeout after 120 seconds
                timeoutId = setTimeout(() => {
                    if (!isResolved) {
                        isResolved = true;
                        if (finalResponse) {
                            resolve(finalResponse);
                        } else {
                            reject(new Error('Request timeout'));
                        }
                    }
                }, 120000);
            })
            .catch(reject);
    });
};

/**
 * Execute AI prompt (non-streaming, waits for final result)
 */
export const executeAI = async (
    request: ExecuteAiRequest
): Promise<ExecuteAiResponse> => {
    return executeAIStream(request, () => { });
};

/**
 * Run Design Response type - includes structured design result
 */
export interface DesignResult {
    designTitle: string;
    designDescription: string;
    implementationApproach: string[];
    htmlPages: Array<{ title: string; content: string }>;
    featuresDelivered: Array<{ category: string; items: string[] }>;
    summaryText: string;
}

export interface RunDesignResponse {
    phase: 'generating' | 'complete' | 'error';
    progress?: number;
    designResult?: DesignResult;
    htmlContent?: string;
    error?: string;
    timeTaken?: string;
}

/**
 * Run design plan - generates HTML/CSS/JS design
 * Called when user clicks "Run" after the plan is shown
 */
export const runDesignStream = async (
    request: {
        provider: AIProvider;
        originalPrompt: string;
        plan?: {
            summary?: string;
            steps?: Array<{ step: number; title: string; description: string }>;
        };
        conversationHistory?: Array<{ role: 'user' | 'assistant', content: string }>;
    },
    onUpdate: (data: RunDesignResponse) => void
): Promise<RunDesignResponse> => {
    const token = localStorage.getItem("token");
    const baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:8000";

    if (!token) {
        return Promise.reject(new Error('Authentication required. Please log in to use AI features.'));
    }

    return new Promise((resolve, reject) => {
        fetch(`${baseURL}/ai/run-design`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(request),
        })
            .then(async response => {
                if (!response.ok) {
                    const error = await response.text();
                    reject(new Error(error || 'Failed to run design'));
                    return;
                }

                const reader = response.body?.getReader();
                const decoder = new TextDecoder();
                let finalResponse: RunDesignResponse = { phase: 'generating' };

                if (!reader) {
                    reject(new Error('No response body'));
                    return;
                }

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const text = decoder.decode(value, { stream: true });
                    const lines = text.split('\n');

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const data = line.slice(6).trim();
                            if (data === '[DONE]') {
                                resolve(finalResponse);
                                return;
                            }
                            try {
                                const parsed: RunDesignResponse = JSON.parse(data);
                                onUpdate(parsed);
                                if (parsed.phase === 'complete' || parsed.phase === 'error') {
                                    finalResponse = parsed;
                                }
                            } catch (e) {
                                // Ignore parsing errors for incomplete chunks
                            }
                        }
                    }
                }

                resolve(finalResponse);
            })
            .catch(reject);
    });
};
