import { describe, it, expect } from 'vitest';
import { getProfile, resolveProfiles, listProfiles, profileHasTemplates } from './profiles.js';

describe('profiles', () => {
  it('lists all 15 dev profiles', () => {
    expect(listProfiles()).toHaveLength(15);
  });

  it('resolves next with figma+pencil MCP', () => {
    expect(getProfile('next').extraMcp).toEqual(['figma', 'pencil']);
  });

  it('dedupes and fails loud on unknown', () => {
    expect(resolveProfiles(['next', 'next'])).toHaveLength(1);
    expect(() => resolveProfiles(['bogus'])).toThrow(/unknown profile/i);
  });

  it('reports template availability per profile', () => {
    expect(profileHasTemplates(getProfile('next'))).toBe(true);
    expect(profileHasTemplates(getProfile('python'))).toBe(false);
  });
});
