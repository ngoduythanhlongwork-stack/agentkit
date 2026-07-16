import { describe, it, expect } from 'vitest';
import { roleToProfiles } from './wizard.js';

describe('roleToProfiles', () => {
  it('maps Frontend + Next.js to the next profile', () => {
    expect(roleToProfiles('Frontend', 'Next.js')).toEqual(['next']);
  });
  it('maps Backend + Go to the go profile', () => {
    expect(roleToProfiles('Backend', 'Go')).toEqual(['go']);
  });
});
