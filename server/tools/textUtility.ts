/**
 * Tool 3: Word / Text Utility
 * Local text analysis and transformations.
 */

import { TextOperation, TextUtilityResult } from '../../src/types';

export function executeTextUtility(
  operation: TextOperation | string,
  text: string
): TextUtilityResult {
  if (text === undefined || text === null || typeof text !== 'string' || text.trim() === '') {
    return {
      success: false,
      operation: operation || 'unknown',
      text: text || '',
      error: 'Please provide some text for me to analyze.',
    };
  }

  const op = (operation || 'word_count').toLowerCase().replace(/\s+/g, '_');

  switch (op) {
    case 'word_count': {
      // Split by whitespace and remove empty strings
      const words = text.trim().split(/\s+/).filter(Boolean);
      return {
        success: true,
        operation: 'word_count',
        text,
        result: words.length,
        details: {
          words: words.length,
          characters: text.length,
        },
      };
    }

    case 'character_count': {
      const charCount = text.length;
      const withoutSpaces = text.replace(/\s+/g, '').length;
      return {
        success: true,
        operation: 'character_count',
        text,
        result: charCount,
        details: {
          characters: charCount,
          words: text.trim().split(/\s+/).filter(Boolean).length,
        },
      };
    }

    case 'reverse': {
      // Handle unicode and graphemes correctly where possible
      const reversed = Array.from(text).reverse().join('');
      return {
        success: true,
        operation: 'reverse',
        text,
        result: reversed,
      };
    }

    case 'uppercase': {
      return {
        success: true,
        operation: 'uppercase',
        text,
        result: text.toUpperCase(),
      };
    }

    case 'lowercase': {
      return {
        success: true,
        operation: 'lowercase',
        text,
        result: text.toLowerCase(),
      };
    }

    case 'sentence_count': {
      // Split on sentence-ending punctuation . ! ? followed by space or end of text
      const trimmed = text.trim();
      if (!trimmed) {
        return {
          success: true,
          operation: 'sentence_count',
          text,
          result: 0,
        };
      }
      const sentences = trimmed
        .split(/[.!?]+(\s+|$)/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const count = Math.max(1, sentences.length);
      return {
        success: true,
        operation: 'sentence_count',
        text,
        result: count,
        details: {
          sentences: count,
          words: trimmed.split(/\s+/).filter(Boolean).length,
        },
      };
    }

    default: {
      return {
        success: false,
        operation: op,
        text,
        error: `Unsupported text operation: "${operation}". Supported: word_count, character_count, reverse, uppercase, lowercase, sentence_count`,
      };
    }
  }
}
