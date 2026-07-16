type Server = Record<string, unknown>;

const CATALOG: Record<string, Server> = {
  serena: {
    command: 'uvx',
    args: ['--from', 'git+https://github.com/oraios/serena', 'serena',
      'start-mcp-server', '--context', 'ide-assistant'],
  },
  context7: { command: 'npx', args: ['-y', '@upstash/context7-mcp'] },
  figma: { command: 'npx', args: ['-y', 'figma-developer-mcp', '--stdio'] },
  pencil: { command: 'npx', args: ['-y', '@pencil/mcp'] },
  github: {
    command: 'npx', args: ['-y', '@modelcontextprotocol/server-github'],
    env: { GITHUB_TOKEN: '${GITHUB_TOKEN}' },
  },
  postgres: {
    command: 'npx', args: ['-y', '@modelcontextprotocol/server-postgres'],
    env: { DATABASE_URL: '${DATABASE_URL}' },
  },
};

const BASE = ['serena', 'context7'];

export function buildMcpJson(extraMcp: string[]): { mcpServers: Record<string, Server> } {
  const keys = [...new Set([...BASE, ...extraMcp])];
  const mcpServers: Record<string, Server> = {};
  for (const k of keys) {
    const server = CATALOG[k];
    if (!server) throw new Error(`agentkit: unknown mcp server "${k}"`);
    mcpServers[k] = server;
  }
  return { mcpServers };
}
