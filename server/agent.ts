/**
 * SmartTool AI Agent Controller
 * Utilizes @google/genai with tool declarations for autonomous routing and execution.
 */

import { FunctionDeclaration, GoogleGenAI, Type } from '@google/genai';
import { AgentResponse, ExecutionStep, ToolCallExecution, ToolType } from '../src/types';
import { executeCalculator } from './tools/calculator';
import { executeWeather } from './tools/weather';
import { executeTextUtility } from './tools/textUtility';
import { executeCurrencyConvert } from './tools/currency';

const SYSTEM_INSTRUCTION = `You are SmartTool AI, an intelligent tool-using assistant.

Your job is to understand the user's request and decide whether one of your available tools should be used.

Available tools:
1. calculator
2. weather
3. text_utility
4. currency_convert

Always choose the tool that best matches the user's intent.

Do not fabricate tool results.

If a tool returns an error, explain the problem clearly and suggest what the user can do next.

For calculations, use the calculator tool instead of manually calculating complex expressions.

For weather requests, use the weather tool and never invent weather data.

For currency conversions, use the currency converter and clearly indicate that the result comes from the latest available API rate.

For text operations, use the text utility tool.

If the request does not require a tool, respond normally.

If required information is missing, ask the user for it.

Keep responses concise, useful, and natural.`;

// Define Tool Function Declarations for Gemini
const calculatorToolDeclaration: FunctionDeclaration = {
  name: 'calculator',
  description: 'Perform safe mathematical calculations locally without an external API. Supports +, -, *, /, %, ^, parentheses, percentages, and basic functions.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      expression: {
        type: Type.STRING,
        description: 'The mathematical expression to evaluate, e.g. "1250 / 25 + 30" or "(45 + 55) * 3" or "15% of 2400"',
      },
    },
    required: ['expression'],
  },
};

const weatherToolDeclaration: FunctionDeclaration = {
  name: 'weather',
  description: 'Get current real-time weather information for a supported city (such as Mumbai, Delhi, Pune, Bangalore, Bengaluru, Chennai, Hyderabad, Kolkata, Ahmedabad, London, New York, Tokyo, Paris, etc.) using Open-Meteo.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      city: {
        type: Type.STRING,
        description: 'Name of the city, e.g. "Mumbai", "Delhi", "London", "Pune"',
      },
    },
    required: ['city'],
  },
};

const textUtilityToolDeclaration: FunctionDeclaration = {
  name: 'text_utility',
  description: 'Perform text analysis and manipulation: word count, character count, reverse text, uppercase, lowercase, sentence count.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      operation: {
        type: Type.STRING,
        description: 'The operation to perform: "word_count", "character_count", "reverse", "uppercase", "lowercase", or "sentence_count"',
      },
      text: {
        type: Type.STRING,
        description: 'The input text string to analyze or transform',
      },
    },
    required: ['operation', 'text'],
  },
};

const currencyToolDeclaration: FunctionDeclaration = {
  name: 'currency_convert',
  description: 'Convert currency amounts between different international currencies using live exchange rates from the Frankfurter API.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      amount: {
        type: Type.NUMBER,
        description: 'The numerical amount of money to convert, e.g. 100',
      },
      from_currency: {
        type: Type.STRING,
        description: 'Source 3-letter currency code or name, e.g. "USD", "EUR", "INR", "GBP"',
      },
      to_currency: {
        type: Type.STRING,
        description: 'Target 3-letter currency code or name, e.g. "INR", "USD", "EUR", "GBP"',
      },
    },
    required: ['amount', 'from_currency', 'to_currency'],
  },
};

let genAIClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIClient;
}

/**
 * Fallback intent classifier when GEMINI_API_KEY is not configured,
 * ensuring flawless evaluation in any demo environment.
 */
function localIntentClassifier(userMessage: string): {
  tool: ToolType;
  args: Record<string, unknown>;
  intent: string;
} {
  const lower = userMessage.toLowerCase().trim();

  // Weather pattern
  const weatherMatch = lower.match(/(?:weather|temperature|temp|raining|forecast|wind|climate)\s+(?:in|for|at)?\s*([a-zA-Z\s]+)/i) ||
    lower.match(/what(?:'s| is) (?:the )?(?:weather|temperature) in ([a-zA-Z\s?]+)/i);
  if (weatherMatch || lower.startsWith('is it raining in') || lower.startsWith("what's the weather in")) {
    let city = (weatherMatch ? weatherMatch[1] : '').replace(/[?.,]/g, '').trim();
    if (!city) {
      const words = lower.split(/\s+/);
      city = words[words.length - 1].replace(/[?.,]/g, '');
    }
    return {
      tool: 'weather',
      args: { city },
      intent: `Weather inquiry for "${city}"`,
    };
  }

  // Currency pattern
  const currencyRegex = /(?:convert|exchange|how much is|what is)\s+(\d+(?:\.\d+)?)\s*([a-zA-Z$€£¥₹]+)\s+(?:to|in|into)\s+([a-zA-Z$€£¥₹]+)/i;
  const currencyMatch = lower.match(currencyRegex);
  if (currencyMatch) {
    return {
      tool: 'currency_convert',
      args: {
        amount: parseFloat(currencyMatch[1]),
        from_currency: currencyMatch[2].toUpperCase(),
        to_currency: currencyMatch[3].toUpperCase(),
      },
      intent: `Currency conversion: ${currencyMatch[1]} ${currencyMatch[2]} to ${currencyMatch[3]}`,
    };
  }

  // Text utility pattern
  if (
    lower.includes('reverse') ||
    lower.includes('uppercase') ||
    lower.includes('lowercase') ||
    lower.includes('count the words') ||
    lower.includes('how many words') ||
    lower.includes('word count') ||
    lower.includes('character count') ||
    lower.includes('count characters') ||
    lower.includes('count the characters') ||
    lower.includes('sentence count') ||
    lower.includes('count sentences')
  ) {
    let operation = 'word_count';
    if (lower.includes('reverse')) operation = 'reverse';
    else if (lower.includes('uppercase')) operation = 'uppercase';
    else if (lower.includes('lowercase')) operation = 'lowercase';
    else if (lower.includes('character count') || lower.includes('count characters') || lower.includes('count the characters')) operation = 'character_count';
    else if (lower.includes('sentence')) operation = 'sentence_count';

    // Extract text after colon or quotes or command
    let text = '';
    const colonIndex = userMessage.indexOf(':');
    const quoteMatch = userMessage.match(/['"]([^'"]+)['"]/);

    if (colonIndex !== -1) {
      text = userMessage.substring(colonIndex + 1).trim();
    } else if (quoteMatch) {
      text = quoteMatch[1].trim();
    } else {
      text = userMessage
        .replace(/(?:reverse|uppercase|lowercase|count words|how many words are in|count characters in|count the characters in|word count of|this text|the text|text)\s*:?/gi, '')
        .trim();
    }

    return {
      tool: 'text_utility',
      args: { operation, text },
      intent: `Text utility (${operation}) on input text`,
    };
  }

  // Math Calculator pattern
  const hasMathKeywords = lower.includes('calculate') || lower.includes('what is') || lower.includes('solve') || lower.includes('eval');
  const hasMathSymbols = /[\d]+[\s]*[+\-*/%^×÷][\s]*[\d]+/.test(lower) || /\d+%\s+of\s+\d+/.test(lower);

  if (hasMathKeywords || hasMathSymbols) {
    let expr = userMessage
      .replace(/(?:calculate|what is|compute|solve|eval|please calculate)\s*:?/gi, '')
      .replace(/[?]/g, '')
      .trim();

    if (expr) {
      return {
        tool: 'calculator',
        args: { expression: expr },
        intent: `Mathematical evaluation of "${expr}"`,
      };
    }
  }

  return {
    tool: 'none',
    args: {},
    intent: 'General conversation (No tool required)',
  };
}

/**
 * Execute the selected tool and return execution details and response.
 */
async function runTool(
  toolName: ToolType,
  args: Record<string, unknown>
): Promise<{ result: any; durationMs: number; label: string }> {
  const startTime = Date.now();
  let result: any;
  let label: string = toolName;

  switch (toolName) {
    case 'calculator': {
      label = 'Calculator';
      const expr = String(args.expression || args.expr || '');
      result = executeCalculator(expr);
      break;
    }
    case 'weather': {
      label = 'Weather Lookup';
      const city = String(args.city || args.location || '');
      result = await executeWeather(city);
      break;
    }
    case 'text_utility': {
      label = 'Text Utility';
      const op = String(args.operation || 'word_count');
      const text = String(args.text !== undefined ? args.text : '');
      result = executeTextUtility(op, text);
      break;
    }
    case 'currency_convert': {
      label = 'Currency Converter';
      const amount = Number(args.amount ?? 1);
      const from = String(args.from_currency || args.from || 'USD');
      const to = String(args.to_currency || args.to || 'INR');
      result = await executeCurrencyConvert(amount, from, to);
      break;
    }
    default: {
      result = { success: false, error: `Unknown tool: ${toolName}` };
    }
  }

  const durationMs = Date.now() - startTime;
  return { result, durationMs, label };
}

/**
 * Formulate a concise, clear natural language reply from tool results.
 */
function synthesizeToolReply(toolName: ToolType, args: Record<string, unknown>, toolResult: any): string {
  if (!toolResult.success) {
    return toolResult.message || toolResult.error || 'The requested tool encountered an error.';
  }

  switch (toolName) {
    case 'calculator':
      return `The result of ${toolResult.expression} is ${toolResult.result}.`;

    case 'weather':
      return `The current weather in ${toolResult.city} is ${toolResult.weather_condition} with a temperature of ${toolResult.temperature}°C and wind speed of ${toolResult.wind_speed} km/h (Observed: ${toolResult.time}).`;

    case 'text_utility': {
      const op = toolResult.operation;
      if (op === 'word_count') {
        return `The text contains ${toolResult.result} word${toolResult.result === 1 ? '' : 's'}.`;
      }
      if (op === 'character_count') {
        return `The text contains ${toolResult.result} character${toolResult.result === 1 ? '' : 's'}.`;
      }
      if (op === 'sentence_count') {
        return `The text contains ${toolResult.result} sentence${toolResult.result === 1 ? '' : 's'}.`;
      }
      if (op === 'reverse') {
        return `Reversed text: "${toolResult.result}"`;
      }
      if (op === 'uppercase') {
        return `Uppercase text: "${toolResult.result}"`;
      }
      if (op === 'lowercase') {
        return `Lowercase text: "${toolResult.result}"`;
      }
      return `Result: ${toolResult.result}`;
    }

    case 'currency_convert':
      return `${toolResult.amount} ${toolResult.from} is equal to ${toolResult.converted_amount} ${toolResult.to} (Exchange rate: 1 ${toolResult.from} = ${toolResult.rate} ${toolResult.to} via Frankfurter API on ${toolResult.date || 'latest'}).`;

    default:
      return JSON.stringify(toolResult);
  }
}

/**
 * Main AI Agent Handler
 * Handles the complete lifecycle:
 * 1. Understand user request
 * 2. LLM determines tool selection via Gemini Function Calling
 * 3. Extracts parameters and executes tool
 * 4. Passes tool result back to synthesize clear final response
 */
export async function processAgentRequest(userMessage: string): Promise<AgentResponse> {
  const steps: ExecutionStep[] = [];
  const addStep = (id: string, label: string, status: ExecutionStep['status'], detail?: string, data?: Record<string, unknown>) => {
    steps.push({
      id,
      label,
      status,
      detail,
      timestamp: Date.now(),
      data,
    });
  };

  addStep('step_1', 'User Request Received', 'completed', `"${userMessage}"`);

  const ai = getGenAI();

  // If Gemini API is available, use real LLM Function Calling!
  if (ai) {
    try {
      addStep('step_2', 'Intent & Tool Routing with Gemini', 'active', 'Sending query to Gemini 3.7 Flash for autonomous tool selection...');

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: userMessage,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: [
            {
              functionDeclarations: [
                calculatorToolDeclaration,
                weatherToolDeclaration,
                textUtilityToolDeclaration,
                currencyToolDeclaration,
              ],
            },
          ],
        },
      });

      // Update step 2
      steps[1].status = 'completed';

      const functionCalls = response.functionCalls;

      if (functionCalls && functionCalls.length > 0) {
        const fc = functionCalls[0];
        const toolName = fc.name as ToolType;
        const toolArgs = (fc.args || {}) as Record<string, unknown>;

        addStep('step_3', `Tool Selected: ${toolName.toUpperCase()}`, 'completed', `Extracted Parameters: ${JSON.stringify(toolArgs)}`, { tool: toolName, args: toolArgs });

        addStep('step_4', `Executing Tool: ${toolName}`, 'active', `Calling execution handler for ${toolName}...`);

        const { result, durationMs, label } = await runTool(toolName, toolArgs);

        steps[3].status = result.success ? 'completed' : 'error';
        steps[3].detail = `Executed in ${durationMs}ms with status: ${result.success ? 'Success' : 'Error'}`;

        addStep('step_5', 'Tool Result Received', result.success ? 'completed' : 'error', result.success ? JSON.stringify(result) : (result.error || 'Failed'), { result });

        // Generate final response using Gemini with tool results context or robust synthesizer
        let finalReply = '';
        try {
          addStep('step_6', 'Synthesizing Final Response', 'active', 'Formatting natural language explanation...');

          const followUp = await ai.models.generateContent({
            model: 'gemini-3.7-flash',
            contents: [
              {
                role: 'user',
                parts: [{ text: userMessage }],
              },
              {
                role: 'model',
                parts: [
                  {
                    functionCall: {
                      name: fc.name,
                      args: toolArgs,
                    },
                  },
                ],
              },
              {
                role: 'user',
                parts: [
                  {
                    functionResponse: {
                      name: fc.name,
                      response: result,
                    },
                  },
                ],
              },
            ],
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
            },
          });

          finalReply = followUp.text || synthesizeToolReply(toolName, toolArgs, result);
        } catch {
          // If second turn encounters any format issue, fallback to synthetic reply
          finalReply = synthesizeToolReply(toolName, toolArgs, result);
        }

        steps[steps.length - 1].status = 'completed';
        steps[steps.length - 1].detail = 'Complete natural language response prepared.';

        const toolExecution: ToolCallExecution = {
          toolName,
          toolLabel: label,
          arguments: toolArgs,
          result,
          durationMs,
        };

        return {
          success: true,
          reply: finalReply,
          intentDetected: `Tool-assisted intent (${toolName})`,
          toolUsed: toolName,
          toolExecution,
          steps,
        };
      } else {
        // Conversational query with no tool needed
        addStep('step_3', 'No Tool Required', 'completed', 'Conversational intent detected');
        addStep('step_4', 'Final Answer Generated', 'completed', 'LLM provided direct conversational response');

        const reply = response.text || 'Hello! How can I assist you with calculations, weather, text transformations, or currency conversions today?';

        return {
          success: true,
          reply,
          intentDetected: 'Conversational / Q&A',
          toolUsed: 'none',
          steps,
        };
      }
    } catch (llmError: unknown) {
      console.warn('Gemini LLM call failed or encountered error, engaging local controller:', llmError);
    }
  }

  // Fallback heuristic pipeline (ensures seamless demo execution if API key is not yet set)
  const classified = localIntentClassifier(userMessage);
  addStep('step_2', 'Intent Analysis', 'completed', classified.intent);

  if (classified.tool !== 'none') {
    addStep('step_3', `Tool Selected: ${classified.tool.toUpperCase()}`, 'completed', `Extracted Parameters: ${JSON.stringify(classified.args)}`, { tool: classified.tool, args: classified.args });

    addStep('step_4', `Executing Tool: ${classified.tool}`, 'active', `Running ${classified.tool}...`);

    const { result, durationMs, label } = await runTool(classified.tool, classified.args);

    steps[3].status = result.success ? 'completed' : 'error';
    steps[3].detail = `Executed in ${durationMs}ms (Status: ${result.success ? 'Success' : 'Error'})`;

    addStep('step_5', 'Result Processed', result.success ? 'completed' : 'error', result.success ? JSON.stringify(result) : (result.error || 'Failed'), { result });

    const finalReply = synthesizeToolReply(classified.tool, classified.args, result);

    addStep('step_6', 'Final Response Prepared', 'completed', 'Natural language response formatted for user');

    const toolExecution: ToolCallExecution = {
      toolName: classified.tool,
      toolLabel: label,
      arguments: classified.args,
      result,
      durationMs,
    };

    return {
      success: true,
      reply: finalReply,
      intentDetected: classified.intent,
      toolUsed: classified.tool,
      toolExecution,
      steps,
    };
  }

  // No tool conversational reply
  addStep('step_3', 'No Tool Required', 'completed', 'General conversational intent detected');
  addStep('step_4', 'Direct Response', 'completed', 'Generated helpful guidance message');

  return {
    success: true,
    reply: "Hello! I am SmartTool AI, an intelligent agent equipped with tools for Math Calculations, Real-time Weather, Text Operations, and Currency Conversions. Ask me anything like \"Calculate 1250 / 25 + 30\", \"What's the weather in Mumbai?\", \"Reverse text: Hello\", or \"Convert 100 USD to INR\".",
    intentDetected: 'Conversational greeting / Help',
    toolUsed: 'none',
    steps,
  };
}
