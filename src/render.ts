import Handlebars from 'handlebars';
import type { RenderContext } from './types.js';

export function buildContext(o: { profile: string; version: string; cwd: string }): RenderContext {
  return { profile: o.profile, version: o.version, cwd: o.cwd };
}

export function renderTemplate(raw: string, ctx: RenderContext): string {
  return Handlebars.compile(raw, { noEscape: true })(ctx);
}

export function composeClaudeBlock(sharedBody: string, partials: string[], ctx: RenderContext): string {
  const parts = [renderTemplate(sharedBody, ctx), ...partials.map((p) => renderTemplate(p, ctx))];
  return parts.join('\n\n');
}

export function composeAgentsBlock(sharedAgents: string, ctx: RenderContext): string {
  return renderTemplate(sharedAgents, ctx);
}
