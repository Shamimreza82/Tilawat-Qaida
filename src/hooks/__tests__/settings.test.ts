/// <reference types="jest" />
import { parseLanguage } from '@/i18n/languages';

import { loadSettings } from '../useSettings';

describe('language setting', () => {
  it('accepts only bn and en', () => {
    expect(parseLanguage('bn')).toBe('bn');
    expect(parseLanguage('en')).toBe('en');
    for (const v of [null, '', 'EN', 'fr']) expect(parseLanguage(v)).toBeNull();
  });

  it('restores the saved language', async () => {
    const s = await loadSettings(async (k) => (k === 'language' ? 'en' : null));
    expect(s).toMatchObject({ language: 'en', fontScale: 1, onboarded: false });
  });

  it('falls back to defaults when the database cannot be read', async () => {
    const s = await loadSettings(async () => {
      throw new Error('locked');
    });
    expect(s).toMatchObject({ language: null, viewMode: 'native' });
  });
});
