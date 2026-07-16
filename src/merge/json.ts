type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function unionDedupe(user: unknown[], scaffold: unknown[]): unknown[] {
  const seen = new Set(user.map((x) => JSON.stringify(x)));
  const out = [...user];
  for (const item of scaffold) {
    const key = JSON.stringify(item);
    if (!seen.has(key)) { seen.add(key); out.push(item); }
  }
  return out;
}

/** Deep merge, user-wins: existing user values are never dropped or overwritten. */
export function mergeJson(user: Obj, scaffold: Obj): Obj {
  const out: Obj = { ...user };
  for (const [k, sv] of Object.entries(scaffold)) {
    if (!(k in out)) { out[k] = sv; continue; }
    const uv = out[k];
    if (isObj(uv) && isObj(sv)) out[k] = mergeJson(uv, sv);
    else if (Array.isArray(uv) && Array.isArray(sv)) out[k] = unionDedupe(uv, sv);
    // else: scalar conflict → keep user value (already in out)
  }
  return out;
}
