export type MergeKind = 'create' | 'marker' | 'json' | 'append' | 'seed';

export interface ProfileDef {
  name: string;
  description: string;
  templateDir: string;
  extraMcp: string[];
  minClaudeCodeVersion?: string;
}

export interface FileEntry {
  /** POSIX path relative to the target project root. */
  relPath: string;
  kind: MergeKind;
  /** Absolute source path in templates/, for file-backed entries. */
  absSrc?: string;
  /** Composed-content entries resolve their body from code, not a single file. */
  compose?: 'claude' | 'agents' | 'mcp';
}

export type UserStrategy = 'ask' | 'skip' | 'overwrite';
export type OpAction = 'create' | 'merge' | 'skip' | 'overwrite';

export interface Operation {
  relPath: string;
  action: OpAction;
  entry: FileEntry;
}

export interface RenderContext {
  profile: string;
  version: string;
  cwd: string;
}
