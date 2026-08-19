/**
 * Express + Vite Server for SmartTool AI Agent
 */

import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { processAgentRequest } from './server/agent';
import { executeCalculator } from './server/tools/calculator';
import { executeWeather, getSupportedCitiesList } from './server/tools/weather';
import { executeTextUtility } from './server/tools/textUtility';
import { executeCurrencyConvert } from './server/tools/currency';

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();

  // Middleware for JSON parsing
  app.use(express.json());

  // API Route: Health Check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      agent: 'SmartTool AI Agent',
      timestamp: new Date().toISOString(),
      geminiConfigured: !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  // API Route: Tool Metadata and Directory
  app.get('/api/tools', (req: Request, res: Response) => {
    res.json({
      tools: [
        {
          id: 'calculator',
          name: 'Calculator',
          description: 'Safe mathematical calculations locally without eval()',
          icon: 'Calculator',
          supportedOperations: ['+', '-', '*', '/', '%', '^', '()', 'percentages', 'functions (sqrt, abs, etc.)'],
          example: 'Calculate 1250 / 25 + 30',
        },
        {
          id: 'weather',
          name: 'Weather Lookup',
          description: 'Real-time weather data from Open-Meteo API',
          icon: 'CloudSun',
          supportedCities: getSupportedCitiesList(),
          example: "What's the current weather in Mumbai?",
        },
        {
          id: 'text_utility',
          name: 'Word / Text Utility',
          description: 'Local text manipulation and analysis',
          icon: 'FileText',
          supportedOperations: ['word_count', 'character_count', 'reverse', 'uppercase', 'lowercase', 'sentence_count'],
          example: 'Reverse this text: AI agents can use tools',
        },
        {
          id: 'currency_convert',
          name: 'Currency Converter',
          description: 'Live currency conversions using the Frankfurter API',
          icon: 'DollarSign',
          example: 'Convert 100 USD to INR',
        },
      ],
    });
  });

  // API Route: AI Agent Chat / Processing
  app.post('/api/agent/chat', async (req: Request, res: Response) => {
    try {
      const { message } = req.body;
      if (!message || typeof message !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Missing required "message" in request body',
        });
        return;
      }

      const response = await processAgentRequest(message);
      res.json(response);
    } catch (err: unknown) {
      console.error('Error processing agent request:', err);
      const errMsg = err instanceof Error ? err.message : 'Internal agent execution error';
      res.status(500).json({
        success: false,
        error: errMsg,
        reply: 'An unexpected error occurred while processing your request. Please try again.',
        steps: [],
      });
    }
  });

  // Direct Tool API: Calculator
  app.post('/api/tools/calculator', (req: Request, res: Response) => {
    const { expression } = req.body;
    const result = executeCalculator(expression);
    res.json(result);
  });

  // Direct Tool API: Weather
  app.post('/api/tools/weather', async (req: Request, res: Response) => {
    const { city } = req.body;
    const result = await executeWeather(city);
    res.json(result);
  });

  // Direct Tool API: Text Utility
  app.post('/api/tools/text-utility', (req: Request, res: Response) => {
    const { operation, text } = req.body;
    const result = executeTextUtility(operation, text);
    res.json(result);
  });

  // Direct Tool API: Currency Convert
  app.post('/api/tools/currency', async (req: Request, res: Response) => {
    const { amount, from, to } = req.body;
    const result = await executeCurrencyConvert(amount, from, to);
    res.json(result);
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartTool AI Agent Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
