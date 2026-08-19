/**
 * Tool 1: Safe Mathematical Calculator
 * Evaluates math expressions safely without using eval().
 */

import { CalculatorResult } from '../../src/types';

export class SafeMathEvaluator {
  private pos = 0;
  private tokens: string[] = [];

  private tokenize(expr: string): string[] {
    // Normalize percentage phrases like "15% of 2400" => "(15 / 100) * 2400"
    let normalized = expr
      .replace(/(\d+(\.\d+)?)%\s+of\s+(\d+(\.\d+)?)/gi, '($1 / 100) * $3')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/,/g, '')
      .trim();

    // Handle trailing % like 20% => (20 / 100)
    normalized = normalized.replace(/(\d+(\.\d+)?)%/g, '($1 / 100)');

    const regex = /\d+(\.\d+)?|[+\-*/%^()]|[a-zA-Z_]\w*/g;
    const matches = normalized.match(regex);
    if (!matches) {
      throw new Error('No valid tokens found in expression');
    }
    return matches;
  }

  public evaluate(rawExpr: string): number {
    if (!rawExpr || !rawExpr.trim()) {
      throw new Error('Empty expression');
    }

    this.tokens = this.tokenize(rawExpr);
    this.pos = 0;

    const result = this.parseExpression();

    if (this.pos < this.tokens.length) {
      throw new Error(`Unexpected token '${this.tokens[this.pos]}' at position ${this.pos}`);
    }

    if (!Number.isFinite(result)) {
      throw new Error('Result is infinite or undefined (e.g. division by zero)');
    }

    // Round slight floating point inaccuracies: e.g., 0.1 + 0.2 => 0.3
    return Number(Math.round(Number(result + 'e+12')) + 'e-12');
  }

  // Expression: Term (('+' | '-') Term)*
  private parseExpression(): number {
    let value = this.parseTerm();

    while (this.pos < this.tokens.length) {
      const token = this.tokens[this.pos];
      if (token === '+') {
        this.pos++;
        value += this.parseTerm();
      } else if (token === '-') {
        this.pos++;
        value -= this.parseTerm();
      } else {
        break;
      }
    }

    return value;
  }

  // Term: Factor (('*' | '/' | '%') Factor)*
  private parseTerm(): number {
    let value = this.parseFactor();

    while (this.pos < this.tokens.length) {
      const token = this.tokens[this.pos];
      if (token === '*') {
        this.pos++;
        value *= this.parseFactor();
      } else if (token === '/') {
        this.pos++;
        const divisor = this.parseFactor();
        if (divisor === 0) {
          throw new Error('Division by zero is not allowed');
        }
        value /= divisor;
      } else if (token === '%') {
        this.pos++;
        const divisor = this.parseFactor();
        if (divisor === 0) {
          throw new Error('Modulo by zero is not allowed');
        }
        value %= divisor;
      } else {
        break;
      }
    }

    return value;
  }

  // Factor: Power ('^' Power)*
  private parseFactor(): number {
    let value = this.parseUnary();

    if (this.pos < this.tokens.length && this.tokens[this.pos] === '^') {
      this.pos++;
      const exponent = this.parseFactor(); // right-associative
      value = Math.pow(value, exponent);
    }

    return value;
  }

  // Unary: ('+' | '-')? Primary
  private parseUnary(): number {
    if (this.pos >= this.tokens.length) {
      throw new Error('Unexpected end of expression');
    }

    const token = this.tokens[this.pos];
    if (token === '+') {
      this.pos++;
      return this.parseUnary();
    }
    if (token === '-') {
      this.pos++;
      return -this.parseUnary();
    }

    return this.parsePrimary();
  }

  // Primary: Number | '(' Expression ')' | Math Function
  private parsePrimary(): number {
    if (this.pos >= this.tokens.length) {
      throw new Error('Unexpected end of expression');
    }

    const token = this.tokens[this.pos];

    // Parentheses
    if (token === '(') {
      this.pos++;
      const val = this.parseExpression();
      if (this.pos >= this.tokens.length || this.tokens[this.pos] !== ')') {
        throw new Error('Mismatched parentheses: missing closing ")"');
      }
      this.pos++;
      return val;
    }

    // Mathematical constants & functions
    const lower = token.toLowerCase();
    if (lower === 'pi') {
      this.pos++;
      return Math.PI;
    }
    if (lower === 'e') {
      this.pos++;
      return Math.E;
    }

    if (['sqrt', 'abs', 'round', 'floor', 'ceil', 'sin', 'cos', 'tan', 'log'].includes(lower)) {
      this.pos++;
      if (this.pos >= this.tokens.length || this.tokens[this.pos] !== '(') {
        throw new Error(`Expected '(' after math function ${token}`);
      }
      this.pos++;
      const arg = this.parseExpression();
      if (this.pos >= this.tokens.length || this.tokens[this.pos] !== ')') {
        throw new Error(`Expected ')' after ${token} argument`);
      }
      this.pos++;

      switch (lower) {
        case 'sqrt':
          if (arg < 0) throw new Error('Cannot calculate square root of a negative number');
          return Math.sqrt(arg);
        case 'abs': return Math.abs(arg);
        case 'round': return Math.round(arg);
        case 'floor': return Math.floor(arg);
        case 'ceil': return Math.ceil(arg);
        case 'sin': return Math.sin(arg);
        case 'cos': return Math.cos(arg);
        case 'tan': return Math.tan(arg);
        case 'log':
          if (arg <= 0) throw new Error('Logarithm requires a positive number');
          return Math.log10 ? Math.log10(arg) : Math.log(arg);
      }
    }

    // Number
    const num = Number(token);
    if (Number.isNaN(num)) {
      throw new Error(`Invalid number or symbol: "${token}"`);
    }

    this.pos++;
    return num;
  }
}

export function executeCalculator(expression: string): CalculatorResult {
  try {
    if (!expression || typeof expression !== 'string' || !expression.trim()) {
      return {
        success: false,
        expression: expression || '',
        error: 'I couldn\'t evaluate that expression. Please provide a valid mathematical expression.',
      };
    }

    const evaluator = new SafeMathEvaluator();
    const result = evaluator.evaluate(expression);

    return {
      success: true,
      expression: expression.trim(),
      result,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown evaluation error';
    return {
      success: false,
      expression,
      error: `I couldn't evaluate that expression. ${message}`,
    };
  }
}
