import { describe, it, expect } from 'vitest';
import { buildContext, renderTemplate, composeClaudeBlock } from './render.js';

const ctx = buildContext({ profile: 'next', version: '0.1.0', cwd: '/tmp/x' });

describe('render', () => {
  it('interpolates handlebars vars', () => {
    expect(renderTemplate('v{{version}} {{profile}}', ctx)).toBe('v0.1.0 next');
  });

  it('composes shared body then profile partials', () => {
    const out = composeClaudeBlock('SHARED {{profile}}', ['PART-A', 'PART-B'], ctx);
    expect(out).toBe('SHARED next\n\nPART-A\n\nPART-B');
  });
});
