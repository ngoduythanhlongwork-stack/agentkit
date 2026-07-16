import { describe, it, expect } from 'vitest';
import { buildMcpJson } from './mcp-catalog.js';

describe('buildMcpJson', () => {
  it('always includes serena and context7', () => {
    const out = buildMcpJson([]);
    expect(Object.keys(out.mcpServers).sort()).toEqual(['context7', 'serena']);
  });

  it('adds figma and pencil for FE/mobile', () => {
    const out = buildMcpJson(['figma', 'pencil']);
    expect(Object.keys(out.mcpServers)).toContain('figma');
    expect(Object.keys(out.mcpServers)).toContain('pencil');
  });

  it('throws on an unknown mcp key', () => {
    expect(() => buildMcpJson(['nope'])).toThrow(/unknown mcp/i);
  });
});
