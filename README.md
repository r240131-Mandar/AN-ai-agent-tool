# SmartTool AI Agent

> **Tagline:** "Ask naturally. Let the agent choose the tool."
>
> Built for the **Pleximus AI Hackathon** — Demonstrating autonomous intent recognition, dynamic tool routing, robust tool execution, and clear response synthesis.

---

## 🚀 Problem Statement

Standard chatbots rely on pure generative hallucination or manual command triggers (e.g. `/weather`, `/calc`) to answer domain-specific questions. They struggle with precise arithmetic calculations, lack real-time data, and cannot perform local data transformations accurately.

**SmartTool AI Agent** bridges this gap:
- Users speak naturally without memorizing command syntaxes.
- An autonomous LLM Agent controller (Google Gemini 3.7 Flash) understands user intent, extracts required parameters, and selects the right tool.
- The tool layer executes computations safely, queries live REST APIs (Open-Meteo & Frankfurter), or manipulates text locally.
- Structured tool results are fed back to the agent controller to produce a human-friendly final explanation with an interactive execution trace.

---

## 🏗️ Architecture & Workflow

```text
User Request
   │
   ▼
LLM Agent Controller (Gemini 3.7 Flash)
   │
   ▼
Intent / Tool Selection Layer
   │
   ├── Tool 1: Calculator (Safe Recursive-Descent AST Evaluator)
   ├── Tool 2: Weather (Open-Meteo REST API)
   ├── Tool 3: Text Utility (Local Text Transformer & Analyzer)
   └── Tool 4: Currency Converter (Frankfurter Live Rates API)
   │
   ▼
Structured Tool Result (JSON)
   │
   ▼
LLM Agent Response Synthesizer
   │
   ▼
Final Natural Language Answer + Visual Execution Card
```

---

## 🛠️ Available Tools

### 1. 🧮 Calculator Tool
* **Purpose:** Safe mathematical evaluations without external APIs or unsafe `eval()`.
* **Features:** Safe recursive-descent tokenization and evaluation supporting `+`, `-`, `*`, `/`, `%`, `^`, parentheses, percentages (e.g., `15% of 2400`), unary signs, square roots, and basic functions.
* **Schema:** `calculator(expression: string)`
* **Example:**
  ```json
  {
    "success": true,
    "expression": "1250 / 25 + 30",
    "result": 80
  }
  ```

### 2. ☀️ Weather Lookup Tool
* **Purpose:** Real-time meteorological data retrieved directly from the **Open-Meteo API**.
* **Features:** City-to-coordinate mapping for Mumbai, Delhi, Pune, Bangalore/Bengaluru, Chennai, Hyderabad, Kolkata, Ahmedabad, London, New York, Tokyo, Paris, and more. Decodes WMO weather codes into human-readable conditions and icons.
* **Schema:** `weather(city: string)`
* **Example:**
  ```json
  {
    "success": true,
    "city": "Mumbai",
    "temperature": 28,
    "wind_speed": 12,
    "weather_code": 1,
    "weather_condition": "Mainly Clear",
    "time": "2026-08-19T10:30"
  }
  ```

### 3. 📝 Word / Text Utility Tool
* **Purpose:** Local string analysis, transformation, and counting.
* **Features:** Word count, character count (with/without whitespace), reverse text, uppercase, lowercase, sentence counter.
* **Schema:** `text_utility(operation: string, text: string)`
* **Example:**
  ```json
  {
    "success": true,
    "operation": "reverse",
    "text": "AI agents can use tools",
    "result": "sloot esu nac stnega IA"
  }
  ```

### 4. 💱 Currency Converter Tool
* **Purpose:** Live currency conversions powered by the **Frankfurter API**.
* **Features:** Converts amounts across major international currencies (USD, EUR, INR, GBP, JPY, CAD, AUD, etc.) and calculates total converted amounts at current rates.
* **Schema:** `currency_convert(amount: number, from_currency: string, to_currency: string)`
* **Example:**
  ```json
  {
    "success": true,
    "amount": 100,
    "from": "USD",
    "to": "INR",
    "rate": 87.5,
    "converted_amount": 8750,
    "date": "2026-08-19"
  }
  ```

---

## ⚡ 2-Minute Hackathon Demo Script

Try these exact prompts to demonstrate the full agent lifecycle:

1. **Math Calculation:**
   > *"Calculate 1250 / 25 + 30"*
   >
   > ➔ **Action:** Agent selects `Calculator`, computes `80`, and presents calculation card.

2. **Live Weather:**
   > *"What's the current weather in Mumbai?"*
   >
   > ➔ **Action:** Agent selects `Weather`, queries Open-Meteo for Mumbai (19.0760, 72.8777), and returns real-time temperature & conditions.

3. **Text Transformation:**
   > *"Reverse this text: AI agents can use tools"*
   >
   > ➔ **Action:** Agent selects `Text Utility` (`reverse`), and outputs `"sloot esu nac stnega IA"`.

4. **Currency Conversion:**
   > *"Convert 100 USD to INR"*
   >
   > ➔ **Action:** Agent selects `Currency Converter`, queries Frankfurter API, and outputs converted INR value with exchange rate.

5. **Edge Case & Error Handling:**
   > *"What's the weather in Atlantis?"*
   >
   > ➔ **Action:** Agent selects `Weather`, identifies that Atlantis is not in the coordinate registry, and returns a helpful error message suggesting supported cities without hallucinating fake weather.

6. **Conversational Greeting (No Tool):**
   > *"Hello, how are you?"*
   >
   > ➔ **Action:** Agent recognizes no tool is required and responds conversationally.

---

## 📡 API Endpoints

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/agent/chat` | `POST` | Main agent chat controller (intent detection, tool routing & execution) |
| `/api/tools` | `GET` | List all available tools, parameters, and metadata |
| `/api/tools/calculator` | `POST` | Direct execution endpoint for safe math calculations |
| `/api/tools/weather` | `POST` | Direct execution endpoint for Open-Meteo weather lookups |
| `/api/tools/text-utility`| `POST` | Direct execution endpoint for local text operations |
| `/api/tools/currency` | `POST` | Direct execution endpoint for Frankfurter currency conversions |
| `/api/health` | `GET` | Service health and configuration status check |

---

## 🛡️ Error Handling

Every tool enforces structured responses and graceful error handling:

* **Unknown City:** `"I don't currently have coordinates for that city. Try Mumbai, Delhi, Pune, London, or another supported city."`
* **Invalid Math Syntax:** `"I couldn't evaluate that expression. Please check the mathematical syntax."`
* **Empty Text Input:** `"Please provide some text for me to analyze."`
* **API Timeouts / Network Outages:** Reverts to structured error responses with HTTP status codes and friendly advice.

---

## 💻 Installation & Setup

### Prerequisites
- Node.js 18+ or 20+
- npm / yarn / pnpm

### Environment Variables
Configure your environment variables in `.env` (refer to `.env.example`):

```env
# Google Gemini API Key for autonomous LLM routing
GEMINI_API_KEY=your_gemini_api_key_here
```

### Installation Steps
```bash
# 1. Install dependencies
npm install

# 2. Run the development server (Express + Vite on Port 3000)
npm run dev

# 3. Build for production
npm run build

# 4. Start production server
npm start
```

---

## 🔮 Future Improvements

1. **Extended Tool Catalog:** Adding Google Calendar scheduling, stock ticker lookups, and PDF summary tools.
2. **Multi-Tool Chaining:** Enabling multi-step workflows (e.g., *"Convert 50 EUR to USD, then calculate 20% tip on the result"*).
3. **Voice Input/Output:** Adding speech-to-text input and Gemini TTS audio playback.
