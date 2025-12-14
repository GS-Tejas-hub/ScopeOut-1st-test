import React, { useState } from 'react';
import {
    Box,
    TextField,
    Button,
    Typography,
    Paper,
    CircularProgress,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Divider,
} from '@mui/material';
import {
    ExpandMore,
    Psychology,
    ListAlt,
    PlayArrow,
    CheckCircle,
} from '@mui/icons-material';
import { executeAIStream, ExecuteAiResponse, AIProvider } from '../../../api/ai';

/**
 * Simple workflow panel component that demonstrates the /api/ai/execute endpoint
 * Following the boilerplate pattern: Thinking → Plan → Execute → Result
 */
const ExecuteWorkflowPanel: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<ExecuteAiResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [provider, setProvider] = useState<AIProvider>(AIProvider.OPENAI);

    const handleRun = async () => {
        if (!prompt.trim()) return;

        setLoading(true);
        setResult(null);
        setError(null);

        try {
            const response = await executeAIStream(
                {
                    provider,
                    prompt: prompt.trim(),
                },
                (update) => {
                    // Update UI in real-time as data streams in
                    setResult(update);
                    console.log('Streaming update:', update.phase, update.currentStep, update.totalSteps);
                }
            );
            setResult(response);
        } catch (err: any) {
            setError(err.message || 'Request failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ maxWidth: 900, p: 3 }}>
            <Typography variant="h5" gutterBottom>
                AI Workflow Assistant
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Enter a task or prompt to see the AI workflow: Thinking → Plan → Execute → Result
            </Typography>

            <Box sx={{ mb: 2 }}>
                <TextField
                    fullWidth
                    multiline
                    rows={4}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Enter a task or prompt..."
                    disabled={loading}
                    sx={{ mb: 1 }}
                />
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Button
                        variant="contained"
                        onClick={handleRun}
                        disabled={loading || !prompt.trim()}
                        startIcon={loading ? <CircularProgress size={16} /> : <PlayArrow />}
                    >
                        {loading ? 'Running...' : 'Run'}
                    </Button>
                    <select
                        value={provider}
                        onChange={(e) => setProvider(e.target.value as AIProvider)}
                        disabled={loading}
                        style={{
                            padding: '8px 12px',
                            borderRadius: '4px',
                            border: '1px solid #ccc',
                        }}
                    >
                        <option value={AIProvider.OPENAI}>OpenAI</option>
                        <option value={AIProvider.CLAUDE}>Claude</option>
                        <option value={AIProvider.GEMINI}>Gemini</option>
                    </select>
                </Box>
            </Box>

            {loading && (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                    <CircularProgress />
                    <Typography variant="body2" sx={{ mt: 2 }}>
                        {result?.phase === 'thinking' && 'Thinking...'}
                        {result?.phase === 'planning' && 'Planning...'}
                        {result?.phase === 'executing' && `Executing step ${result.currentStep || 0} of ${result.totalSteps || 0}...`}
                        {!result?.phase && 'Starting...'}
                    </Typography>
                    {result?.phase === 'executing' && result.totalSteps && (
                        <Typography variant="caption" color="text.secondary">
                            Progress: {result.currentStep || 0} / {result.totalSteps}
                        </Typography>
                    )}
                </Box>
            )}

            {error && (
                <Paper sx={{ p: 2, bgcolor: 'error.light', color: 'error.contrastText', mb: 2 }}>
                    <Typography variant="body2">{error}</Typography>
                </Paper>
            )}

            {result && (
                <Box sx={{ mt: 3 }}>
                    {/* Thinking Section */}
                    {result.thinking && (
                        <Accordion defaultExpanded>
                            <AccordionSummary expandIcon={<ExpandMore />}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Psychology color="primary" />
                                    <Typography variant="h6">Thinking</Typography>
                                </Box>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography
                                    variant="body2"
                                    sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}
                                >
                                    {result.thinking}
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                    )}

                    {/* Plan Section */}
                    {result.plan && result.plan.length > 0 && (
                        <Accordion defaultExpanded>
                            <AccordionSummary expandIcon={<ExpandMore />}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <ListAlt color="primary" />
                                    <Typography variant="h6">Plan</Typography>
                                </Box>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Box component="pre" sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
                                    {JSON.stringify(result.plan, null, 2)}
                                </Box>
                            </AccordionDetails>
                        </Accordion>
                    )}

                    {/* Executed Steps Section */}
                    {result.executedSteps && result.executedSteps.length > 0 && (
                        <Accordion defaultExpanded>
                            <AccordionSummary expandIcon={<ExpandMore />}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <CheckCircle color="success" />
                                    <Typography variant="h6">Executed Steps</Typography>
                                    {result.totalSteps && (
                                        <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                            ({result.currentStep || 0} / {result.totalSteps})
                                        </Typography>
                                    )}
                                </Box>
                            </AccordionSummary>
                            <AccordionDetails>
                                {result.executedSteps.map((item, idx) => (
                                <Box key={idx} sx={{ mb: 2 }}>
                                    <Paper
                                        sx={{
                                            p: 2,
                                            border: '1px solid #e0e0e0',
                                            borderRadius: 1,
                                        }}
                                    >
                                        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                            {item.step.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                            {item.step.desc}
                                        </Typography>
                                        <Divider sx={{ my: 1 }} />
                                        <Typography
                                            variant="body2"
                                            sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}
                                        >
                                            {item.output}
                                        </Typography>
                                    </Paper>
                                </Box>
                                ))}
                            </AccordionDetails>
                        </Accordion>
                    )}
                </Box>
            )}
        </Box>
    );
};

export default ExecuteWorkflowPanel;

