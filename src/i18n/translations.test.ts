import { describe, expect, it } from 'vitest';
import enCommon from '../locales/en/common.json';
import esCommon from '../locales/es/common.json';

function flattenTranslations(
  obj: Record<string, unknown>,
  prefix = '',
): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      result[fullKey] = value;
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(
        result,
        flattenTranslations(value as Record<string, unknown>, fullKey),
      );
    } else {
      throw new Error(`Unexpected translation value type at "${fullKey}"`);
    }
  }

  return result;
}

function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\{\{[^}]+\}\}/g) ?? [];
  return [...new Set(matches)].sort();
}

describe('Member portal EN/ES translation dictionaries', () => {
  const enFlat = flattenTranslations(enCommon);
  const esFlat = flattenTranslations(esCommon);

  it('has identical translation keys in English and Spanish', () => {
    const enKeys = Object.keys(enFlat).sort();
    const esKeys = Object.keys(esFlat).sort();
    expect(esKeys).toEqual(enKeys);
  });

  it('has non-empty strings for every key in both languages', () => {
    for (const [key, value] of Object.entries(enFlat)) {
      expect(value.trim(), `Empty EN key: ${key}`).not.toBe('');
    }
    for (const [key, value] of Object.entries(esFlat)) {
      expect(value.trim(), `Empty ES key: ${key}`).not.toBe('');
    }
  });

  it('preserves matching {{placeholder}} variables across English and Spanish', () => {
    for (const key of Object.keys(enFlat)) {
      expect(extractPlaceholders(esFlat[key]), `Placeholder mismatch at "${key}"`).toEqual(
        extractPlaceholders(enFlat[key]),
      );
    }
  });
});
