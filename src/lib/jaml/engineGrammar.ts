// The filter grammar, read from the engine package: motely-wasm/jaml/vocab.json is written by
// the engine's own tests from what its loader binds. Nothing in this file lists a key or a name.

import vocabJson from "motely-wasm/jaml/vocab.json" with { type: "json" };

/** What a member takes: `form` is the engine's word for its shape, `enum` the name list it draws from, `type` the nested mapping. */
export interface GrammarMember {
  form: string;
  enum?: string;
  type?: string;
  required?: boolean;
}

export interface Grammar {
  /** Top-level document keys. */
  root: Record<string, GrammarMember>;
  /** Clause key (`legendaryJoker`) -> the type it loads (`legendaryJokerClause`). */
  clauses: Record<string, string>;
  /** Every clause type and nested mapping: its members by the key a document writes. */
  types: Record<string, Record<string, GrammarMember>>;
  /** Every enum's names, in the engine's order. */
  enums: Record<string, string[]>;
}

type RawMember = string | { form: string; enum?: string; type?: string; required?: boolean };

interface RawVocab {
  filter?: { members?: Record<string, RawMember> };
  clauseKeys?: Record<string, string>;
  clauses?: Record<string, { members?: Record<string, RawMember> }>;
  blocks?: Record<string, { members?: Record<string, RawMember> }>;
  enums?: Record<string, string[]>;
}

function normalizeMember(raw: RawMember): GrammarMember {
  if (typeof raw !== "string") return raw;
  if (raw === "text") return { form: "Text" };
  if (raw === "number") return { form: "Int" };
  if (raw === "numbers") return { form: "Ints" };
  if (raw === "texts") return { form: "Texts" };
  if (raw === "flag") return { form: "Bool" };
  if (raw === "clauses") return { form: "Clauses" };
  if (raw === "eventRolls") return { form: "EventRolls" };
  if (raw.startsWith("name:")) return { form: "Name", enum: raw.slice("name:".length) };
  if (raw.startsWith("names:")) return { form: "Names", enum: raw.slice("names:".length) };
  if (raw.startsWith("block:")) return { form: "Object", type: raw.slice("block:".length) };
  if (raw.startsWith("card:")) return { form: "CardSlot", enum: raw.slice("card:".length) };
  if (raw.startsWith("soulOrderEntries:")) return { form: "Objects", type: "soulOrderEntry" };
  return { form: raw };
}

function normalizeMembers(members: Record<string, RawMember> | undefined): Record<string, GrammarMember> {
  const out: Record<string, GrammarMember> = {};
  for (const [key, value] of Object.entries(members ?? {})) out[key] = normalizeMember(value);
  return out;
}

function normalizeVocab(v: RawVocab): Grammar {
  // New schema: { filter: { members }, clauseKeys, clauses: { name: { keys, members } }, blocks: { name: { members } }, enums }
  if (v.filter?.members) {
    const root = normalizeMembers(v.filter.members);
    const clauses: Record<string, string> = { ...(v.clauseKeys ?? {}) };
    const types: Record<string, Record<string, GrammarMember>> = {};
    for (const [name, def] of Object.entries(v.clauses ?? {})) {
      types[name] = normalizeMembers(def.members);
    }
    for (const [name, def] of Object.entries(v.blocks ?? {})) {
      types[name] = normalizeMembers(def.members);
    }
    return { root, clauses, types, enums: v.enums ?? {} };
  }
  // Old schema passthrough.
  return v as unknown as Grammar;
}

export const GRAMMAR = normalizeVocab(vocabJson as RawVocab);

const clauseTypes = new Set(Object.values(GRAMMAR.clauses));

/** Where each nested mapping sits: its type -> the key that holds it (`jokerSourceConfig` -> `sources`). */
const hostKeyOf: Record<string, string> = {};
for (const members of [GRAMMAR.root, ...Object.values(GRAMMAR.types)])
  for (const [key, member] of Object.entries(members))
    if (member.type && !clauseTypes.has(member.type)) hostKeyOf[member.type] ??= key;

/** Every key a document can write, once each, with where it goes. */
export const GRAMMAR_KEYS: readonly { key: string; where: "document" | "clause" | "member"; detail: string }[] = (() => {
  const seen = new Set<string>();
  const all: { key: string; where: "document" | "clause" | "member"; detail: string }[] = [];
  const add = (key: string, where: "document" | "clause" | "member", detail: string) => {
    if (!seen.has(key)) {
      seen.add(key);
      all.push({ key, where, detail });
    }
  };
  for (const key of Object.keys(GRAMMAR.root)) add(key, "document", "document");
  for (const [key, type] of Object.entries(GRAMMAR.clauses)) add(key, "clause", `clause → ${type}`);
  for (const [type, members] of Object.entries(GRAMMAR.types))
    for (const key of Object.keys(members)) add(key, "member", clauseTypes.has(type) ? "clause key" : `${hostKeyOf[type] ?? type} key`);
  return all;
})();

/**
 * The names a key's value is drawn from, or null when it takes no name. A clause key answers
 * for its own clause (`legendaryJoker` -> the five legendaries). A key that several types
 * share with different lists (`jokers`) answers with the widest one.
 */
export function namesFor(key: string): readonly string[] | null {
  const own = GRAMMAR.clauses[key];
  const candidates = own
    ? [GRAMMAR.types[own][key]]
    : [GRAMMAR.root[key], ...Object.values(GRAMMAR.types).map((members) => members[key])];
  let widest: readonly string[] | null = null;
  for (const member of candidates) {
    const names = member?.enum ? GRAMMAR.enums[member.enum] : undefined;
    if (names && (!widest || names.length > widest.length)) widest = names;
  }
  return widest;
}
