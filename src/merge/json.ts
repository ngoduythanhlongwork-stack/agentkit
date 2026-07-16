type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Keys that alias the prototype chain. Bracket-assigning or `in`-checking
 * these on a plain object touches Object.prototype's magic accessors
 * instead of a normal data property, so they are never merged.
 */
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Canonical string form used only for dedupe-key comparisons: object keys
 * are sorted recursively so two structurally-identical objects with
 * different key insertion order hash to the same key.
 */
function canonicalKey(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalKey).join(',')}]`;
  if (isObj(value)) {
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalKey(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function unionDedupe(user: unknown[], scaffold: unknown[]): unknown[] {
  const seen = new Set(user.map(canonicalKey));
  const out = [...user];
  for (const item of scaffold) {
    const key = canonicalKey(item);
    if (!seen.has(key)) { seen.add(key); out.push(item); }
  }
  return out;
}

/** Deep merge, user-wins: existing user values are never dropped or overwritten. */
export function mergeJson(user: Obj, scaffold: Obj): Obj {
  const out: Obj = { ...user };
  for (const [k, sv] of Object.entries(scaffold)) {
    // Never merge prototype-aliasing keys: skipping them entirely means a
    // bracket-assignment like out[k] = sv can never reach Object.prototype's
    // __proto__ setter, regardless of what's already on `out`.
    if (UNSAFE_KEYS.has(k)) continue;
    if (!Object.prototype.hasOwnProperty.call(out, k)) { out[k] = sv; continue; }
    const uv = out[k];
    if (isObj(uv) && isObj(sv)) out[k] = mergeJson(uv, sv);
    else if (Array.isArray(uv) && Array.isArray(sv)) out[k] = unionDedupe(uv, sv);
    // else: type mismatch (scalar-vs-scalar, or object-vs-array, etc.) → keep user value (already in out)
  }
  return out;
}
