/**
 * Shared TypeScript interfaces and types for SmartTool AI Agent
 */

export type ToolType = 'calculator' | 'weather' | 'text_utility' | 'currency_convert' | 'none';

export type TextOperation = 'word_count' | 'character_count' | 'reverse' | 'uppercase' | 'lowercase' | 'sentence_count';

export interface CalculatorResult {
  success: boolean;
  expression: string;
  result?: number | string;
  error?: string;
}

export interface WeatherResult {
  success: boolean;
  city?: string;
  latitude?: number;
  longitude?: number;
  temperature?: number;
  wind_speed?: number;
  weather_code?: number;
  weather_condition?: string;
  weather_icon?: string;
  time?: string;
  error?: string;
  message?: string;
}

export interface TextUtilityResult {
  success: boolean;
  operation?: TextOperation | string;
  text?: string;
  result?: number | string;
  error?: string;
  details?: {
    words?: number;
    characters?: number;
    sentences?: number;
  };
}

export interface CurrencyResult {
  success: boolean;
  amount?: number;
  from?: string;
  to?: string;
  rate?: number;
  converted_amount?: number;
  date?: string;
  error?: string;
  message?: string;
}

export type AnyToolResult = CalculatorResult | WeatherResult | TextUtilityResult | CurrencyResult;

export interface ExecutionStep {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  detail?: string;
  timestamp?: number;
  data?: Record<string, unknown>;
}

export interface ToolCallExecution {
  toolName: ToolType;
  toolLabel: string;
  arguments: Record<string, unknown>;
  result: AnyToolResult;
  durationMs: number;
}

export interface AgentResponse {
  success: boolean;
  reply: string;
  intentDetected?: string;
  toolUsed?: ToolType;
  toolExecution?: ToolCallExecution;
  steps: ExecutionStep[];
  error?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  toolExecution?: ToolCallExecution;
  steps?: ExecutionStep[];
  isError?: boolean;
}
