import { describe, it, expect } from 'vitest';
import {
  refKey,
  refEquals,
  formatRef,
  formatRefShort,
  parseRef,
  parsePrPath,
  parseListPath,
} from '../src/lib/pr-ref.js';
import type { PrRef } from '../src/types/index.js';

const current: PrRef = { owner: 'acme-org', repo: 'client-app', number: 1 };

describe('pr-ref', () => {
  it('refKey is case-insensitive and stable', () => {
    expect(refKey({ owner: 'Acme', repo: 'APP', number: 9 })).toBe('acme/app#9');
    expect(refEquals({ owner: 'A', repo: 'b', number: 2 }, { owner: 'a', repo: 'B', number: 2 })).toBe(
      true,
    );
  });

  it('formatRef is the full cross-repo form', () => {
    expect(formatRef({ owner: 'o', repo: 'r', number: 5 })).toBe('o/r#5');
  });

  it('formatRefShort drops owner/repo only for same-repo refs', () => {
    expect(formatRefShort({ owner: 'acme-org', repo: 'client-app', number: 91 }, current)).toBe(
      '#91',
    );
    expect(formatRefShort({ owner: 'acme-org', repo: 'other', number: 12 }, current)).toBe(
      'acme-org/other#12',
    );
  });

  it('parseRef handles same-repo numeric forms', () => {
    expect(parseRef('#91', current)).toEqual({ ...current, number: 91 });
    expect(parseRef('91', current)).toEqual({ ...current, number: 91 });
    expect(parseRef('  42 ', current)).toEqual({ ...current, number: 42 });
  });

  it('parseRef handles cross-repo form', () => {
    expect(parseRef('acme-org/other-repo#123', current)).toEqual({
      owner: 'acme-org',
      repo: 'other-repo',
      number: 123,
    });
  });

  it('parseRef returns null for incomplete / title text', () => {
    expect(parseRef('Create user', current)).toBeNull();
    expect(parseRef('acme-org/other-repo', current)).toBeNull();
    expect(parseRef('', current)).toBeNull();
  });

  it('parsePrPath extracts ref from a PR URL path', () => {
    expect(parsePrPath('/acme-org/client-app/pull/97/files')).toEqual({
      owner: 'acme-org',
      repo: 'client-app',
      number: 97,
    });
    expect(parsePrPath('/acme-org/client-app/issues/97')).toBeNull();
    expect(parsePrPath('/settings')).toBeNull();
  });

  it('parseListPath extracts owner/repo from a /pulls URL', () => {
    expect(parseListPath('/acme-org/client-app/pulls')).toEqual({
      owner: 'acme-org',
      repo: 'client-app',
    });
    expect(parseListPath('/acme-org/client-app/pulls?q=is%3Aopen')).toEqual({
      owner: 'acme-org',
      repo: 'client-app',
    });
    expect(parseListPath('/acme-org/client-app/pull/97')).toBeNull();
    expect(parseListPath('/pulls')).toBeNull();
  });
});
