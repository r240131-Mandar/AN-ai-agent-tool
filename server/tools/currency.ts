/**
 * Tool 4: Currency Converter
 * Real-time conversion using the Frankfurter API.
 */

import { CurrencyResult } from '../../src/types';

// Map common currency names or symbols to standard ISO 3-letter codes
const CURRENCY_ALIASES: Record<string, string> = {
  dollar: 'USD',
  dollars: 'USD',
  usd: 'USD',
  '$': 'USD',
  us: 'USD',
  'us dollar': 'USD',
  rupee: 'INR',
  rupees: 'INR',
  inr: 'INR',
  '₹': 'INR',
  'indian rupee': 'INR',
  euro: 'EUR',
  euros: 'EUR',
  eur: 'EUR',
  '€': 'EUR',
  pound: 'GBP',
  pounds: 'GBP',
  gbp: 'GBP',
  '£': 'GBP',
  'british pound': 'GBP',
  yen: 'JPY',
  jpy: 'JPY',
  '¥': 'JPY',
  'japanese yen': 'JPY',
  cad: 'CAD',
  'canadian dollar': 'CAD',
  aud: 'AUD',
  'australian dollar': 'AUD',
  chf: 'CHF',
  'swiss franc': 'CHF',
  cny: 'CNY',
  'chinese yuan': 'CNY',
  sgd: 'SGD',
  'singapore dollar': 'SGD',
  aed: 'AED',
  dirham: 'AED',
  nzd: 'NZD',
  sek: 'SEK',
  nok: 'NOK',
  mxn: 'MXN',
  brl: 'BRL',
  zar: 'ZAR',
};

function normalizeCurrencyCode(input: string): string {
  if (!input) return '';
  const cleaned = input.toLowerCase().replace(/[^a-z0-9$€£¥₹]/g, '').trim();
  return CURRENCY_ALIASES[cleaned] || input.toUpperCase().trim();
}

export async function executeCurrencyConvert(
  amount: number | string,
  fromCurrency: string,
  toCurrency: string
): Promise<CurrencyResult> {
  const numericAmount = typeof amount === 'number' ? amount : parseFloat(String(amount));

  if (Number.isNaN(numericAmount) || numericAmount < 0) {
    return {
      success: false,
      error: 'Invalid amount',
      message: 'Please specify a valid numeric amount to convert.',
    };
  }

  const from = normalizeCurrencyCode(fromCurrency);
  const to = normalizeCurrencyCode(toCurrency);

  if (!from || !to) {
    return {
      success: false,
      error: 'Missing currency',
      message: 'Please specify both source and target currencies (e.g., USD to INR).',
    };
  }

  // Handle same currency conversion
  if (from === to) {
    return {
      success: true,
      amount: numericAmount,
      from,
      to,
      rate: 1,
      converted_amount: numericAmount,
      date: new Date().toISOString().split('T')[0],
    };
  }

  try {
    const url = `https://api.frankfurter.dev/v1/latest?amount=${encodeURIComponent(
      numericAmount
    )}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'SmartToolAI-PleximusHackathon',
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 404) {
        return {
          success: false,
          amount: numericAmount,
          from,
          to,
          error: 'Unsupported currency pair',
          message: `Currency conversion between ${from} and ${to} is not currently supported. Frankfurter supports major currencies including USD, EUR, INR, GBP, JPY, CAD, AUD, etc.`,
        };
      }
      return {
        success: false,
        amount: numericAmount,
        from,
        to,
        error: `HTTP Error ${response.status}`,
        message: "I couldn't retrieve the latest exchange rate right now.",
      };
    }

    const data = await response.json();

    if (!data || !data.rates || data.rates[to] === undefined) {
      return {
        success: false,
        amount: numericAmount,
        from,
        to,
        error: 'Missing rate in response',
        message: "I couldn't retrieve the latest exchange rate right now.",
      };
    }

    const convertedAmount = data.rates[to];
    const unitRate = numericAmount > 0 ? convertedAmount / numericAmount : convertedAmount;

    return {
      success: true,
      amount: numericAmount,
      from,
      to,
      rate: Number(unitRate.toFixed(4)),
      converted_amount: Number(convertedAmount.toFixed(2)),
      date: data.date,
    };
  } catch (err: unknown) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      success: false,
      amount: numericAmount,
      from,
      to,
      error: isAbort ? 'Request timeout' : 'Network error',
      message: "I couldn't retrieve the latest exchange rate right now.",
    };
  }
}
