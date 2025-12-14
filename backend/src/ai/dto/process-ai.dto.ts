import { IsString, IsNotEmpty, IsOptional, IsEnum, IsObject, IsArray } from 'class-validator';

export enum AIProvider {
    OPENAI = 'openai',
    CLAUDE = 'claude',
    GEMINI = 'gemini',
}

export class ProcessAiDto {
    @IsEnum(AIProvider)
    @IsNotEmpty()
    provider: AIProvider;

    @IsString()
    @IsNotEmpty()
    prompt: string;

    @IsOptional()
    @IsObject()
    context?: any;

    @IsOptional()
    @IsArray()
    conversation_history?: Array<{ role: 'user' | 'assistant', content: string }>;

    @IsOptional()
    @IsArray()
    attachments?: Array<{ name: string; type: string; url?: string; path?: string }>;
}

export class ClassificationResult {
    intent: 'general' | 'think' | 'plan' | 'design' | 'persona' | 'solve';
    confidence: number;
    reasoning: string;
}

export class ThinkingResult {
    intent: string;
    reasoning: string;
    nextStep: 'plan' | 'execute' | 'clarify';
}

export class PlanningResult {
    plan: Array<{
        step: number;
        title: string;
        desc: string;
    }>;
}

export class UIElement {
    name: string;
    type: string;
    description: string;
    placement: string;
    styling: string;
}

export class ColorScheme {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    description: string;
}

export class Layout {
    type: string;
    structure: string;
    responsive: string;
}

export class Component {
    name: string;
    description: string;
    props: string[];
    usage: string;
}

export class Interaction {
    element: string;
    action: string;
    result: string;
    animation: string;
}

export class DesignResult {
    design_summary: string;
    ui_elements: UIElement[];
    colorScheme: ColorScheme;
    layout: Layout;
    components: Component[];
    interactions: Interaction[];
    accessibility: string[];
    implementation_notes: string;
    preview_text: string;
}

export class HtmlCssResult {
    html: string;
    css: string;
    description: string;
    features: string[];
    responsive: string;
    browser_support: string;
    dependencies: string[];
    customization_notes: string;
    implementation_steps: string[];
}

export class RequirementQuestion {
    question: string;
    category: string;
    importance: 'critical' | 'high' | 'medium' | 'low';
    context: string;
}

export class RequirementResult {
    type: 'question' | 'requirements_complete';
    questions: RequirementQuestion[];
    gathered_requirements: {
        app_type?: string;
        target_users?: string;
        key_features?: string[];
        design_style?: string;
        tech_preferences?: string[];
        additional_notes?: string;
    };
    message: string;
}

export class ReactComponent {
    name: string;
    file: string;
    code: string;
    dependencies: string[];
    description: string;
}

export class ReactUIResult {
    app_name: string;
    description: string;
    tech_stack: string[];
    components: ReactComponent[];
    main_app: {
        file: string;
        code: string;
        dependencies: string[];
    };
    package_json: {
        dependencies: Record<string, string>;
    };
    features: string[];
    installation_steps: string[];
    customization_notes: string;
}

export class PersonaResult {
    name: string;
    role: string;
    traits: string[];
    goals: string[];
    background: string;
}

export class ProcessAiResponse {
    intent?: string;
    thinking?: ThinkingResult | string; // Can be structured result or raw thinking text
    plan?: PlanningResult | {
        summary?: string;
        steps?: Array<{
            step: number;
            title: string;
            description: string;
        }>;
    };
    design?: DesignResult;
    html_css?: HtmlCssResult;
    requirements?: RequirementResult;
    react_ui?: ReactUIResult;
    persona?: PersonaResult;
    response?: string;
    isComplex?: boolean; // Indicates if the task is complex and requires a plan
    phase?: 'thinking' | 'thinking_complete' | 'gathering_requirements' | 'planning' | 'planning_complete' | 'responding' | 'executing' | 'complete' | 'awaiting_action';
    conversation_context?: Array<{ role: 'user' | 'assistant', content: string }>;
}

export class ExecuteAiDto {
    @IsEnum(AIProvider)
    @IsNotEmpty()
    provider: AIProvider;

    @IsString()
    @IsNotEmpty()
    prompt: string;
}

export class ExecuteAiResponse {
    thinking: string;
    plan: Array<{
        title: string;
        desc: string;
    }>;
    executedSteps: Array<{
        step: {
            title: string;
            desc: string;
        };
        output: string;
    }>;
}

