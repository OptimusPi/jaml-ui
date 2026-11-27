#!/usr/bin/env node
/**
 * JAML MCP server — LSP-like JAML authoring tools over stdio.
 *
 * Exposes validation, completions, hover, context, and vocab for Balatro JAML
 * filters using motely-wasm and its shipped vocab. Transport: newline-delimited
 * JSON-RPC 2.0 on stdin/stdout (MCP stdio).
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import readline from "node:readline";
import bootsharp, { JamlConfigLoader } from "motely-wasm";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = JSON.parse(readFileSync(join(HERE, "../package.json"), "utf8"));
const VOCAB = JSON.parse(
  readFileSync(join(HERE, "../node_modules/motely-wasm/jaml/vocab.json"), "utf8"),
);

const SERVER_INFO = { name: "jaml-mcp", version: PKG.version };
const PROTOCOL_VERSION = "2024-11-05";

function normalizeMembers(members = {}) {
  const out = {};
  for (const [key, raw] of Object.entries(members)) {
    if (typeof raw !== "string") {
      out[key] = raw;
      continue;
    }
    if (raw.startsWith("name:")) out[key] = { form: "Name", enum: raw.slice("name:".length) };
    else if (raw.startsWith("names:")) out[key] = { form: "Names", enum: raw.slice("names:".length) };
    else if (raw.startsWith("block:")) out[key] = { form: "Object", type: raw.slice("block:".length) };
    else if (raw.startsWith("card:")) out[key] = { form: "CardSlot", enum: raw.slice("card:".length) };
    else out[key] = { form: raw };
  }
  return out;
}

function normalizeVocab(v) {
  if (v && typeof v === "object" && v.filter?.members) {
    const root = normalizeMembers(v.filter.members);
    const clauses = { ...(v.clauseKeys ?? {}) };
    const types = {};
    for (const [name, def] of Object.entries(v.clauses ?? {})) types[name] = normalizeMembers(def?.members);
    for (const [name, def] of Object.entries(v.blocks ?? {})) types[name] = normalizeMembers(def?.members);
    return { root, clauses, types, enums: v.enums ?? {} };
  }
  return { root: v.root ?? {}, clauses: v.clauses ?? {}, types: v.types ?? {}, enums: v.enums ?? {} };
}

const GRAMMAR = normalizeVocab(VOCAB);

function namesFor(key) {
  const own = GRAMMAR.clauses[key];
  const candidates = own
    ? [GRAMMAR.types[own]?.[key]]
    : [GRAMMAR.root[key], ...Object.values(GRAMMAR.types).map((members) => members[key])];
  let widest = null;
  for (const member of candidates) {
    const names = member?.enum ? GRAMMAR.enums[member.enum] : undefined;
    if (names && (!widest || names.length > widest.length)) widest = names;
  }
  return widest;
}

function positionToOffset(text, line, character) {
  const lines = text.split("\n");
  let offset = 0;
  for (let i = 0; i < Math.min(line, lines.length); i++) offset += lines[i].length + 1;
  return Math.min(offset + character, text.length);
}

function resolveOffset(args) {
  const text = String(args.text ?? "");
  if (typeof args.offset === "number") return Math.max(0, Math.min(args.offset, text.length));
  return positionToOffset(text, Number(args.line ?? 0), Number(args.character ?? 0));
}

function textResult(text) {
  return { content: [{ type: "text", text }] };
}

async function ensureBooted() {
  if (bootsharp.getStatus() !== bootsharp.BootStatus.Booted) await bootsharp.boot();
}

async function getDiagnostics(text) {
  await ensureBooted();
  const message = JamlConfigLoader.check(text);
  if (!message) return [];
  const m = /\bline (\d+)\b/i.exec(message);
  const line = m ? Math.max(0, Number(m[1]) - 1) : 0;
  return [
    {
      severity: "error",
      range: { start: { line, character: 0 }, end: { line, character: 1 } },
      message,
    },
  ];
}

function getCompletions(text, offset) {
  const before = text.slice(0, offset);
  const lineStart = before.lastIndexOf("\n") + 1;
  const line = before.slice(lineStart);
  const valueOf = /^\s*-?\s*(\w+):\s*\[?(?:[\w-]+,\s*)*[\w-]*$/.exec(line);
  if (valueOf) {
    const list = namesFor(valueOf[1]);
    if (list) return list.map((label) => ({ label, kind: "enum", detail: valueOf[1], insertText: label }));
  }
  const keys = new Set([...Object.keys(GRAMMAR.root), ...Object.keys(GRAMMAR.clauses)]);
  for (const members of Object.values(GRAMMAR.types)) for (const key of Object.keys(members)) keys.add(key);
  return Array.from(keys).map((label) => ({ label, kind: "field", detail: "JAML key", insertText: `${label}: ` }));
}

function getHover(text, offset) {
  const before = text.slice(0, offset);
  const after = text.slice(offset);
  const left = (before.match(/[\w-]+$/) ?? [""])[0];
  const right = (after.match(/^[\w-]+/) ?? [""])[0];
  const word = `${left}${right}`;
  if (!word) return null;
  const list = namesFor(word);
  if (list) return { markdown: `**${word}** — accepts: ${list.slice(0, 30).join(", ")}${list.length > 30 ? ", ..." : ""}` };
  if (word in GRAMMAR.root || word in GRAMMAR.clauses) return { markdown: `**${word}** — JAML key` };
  return null;
}

function getContext(text, offset) {
  const before = text.slice(0, offset);
  const lineStart = before.lastIndexOf("\n") + 1;
  const line = before.slice(lineStart);
  const keyMatch = /^\s*-?\s*(\w+):\s*(.*)$/.exec(line);
  if (keyMatch) {
    return { kind: "value", key: keyMatch[1], prefix: keyMatch[2] ?? "", names: namesFor(keyMatch[1]) };
  }
  const prefix = (line.match(/[\w-]*$/) ?? [""])[0];
  return { kind: "key", prefix };
}

const TOOLS = [
  {
    name: "jaml_validate",
    description:
      "Validate JAML text and return diagnostics. ALWAYS validate JAML before presenting it to the user.",
    inputSchema: {
      type: "object",
      properties: { text: { type: "string", description: "The full JAML document." } },
      required: ["text"],
    },
    async call(args) {
      const diags = await getDiagnostics(String(args.text ?? ""));
      if (diags.length === 0) return textResult("valid - no diagnostics");
      const lines = diags.map(
        (d) => `${d.severity} ${d.range.start.line + 1}:${d.range.start.character + 1} - ${d.message}`,
      );
      return textResult(lines.join("\n"));
    },
  },
  {
    name: "jaml_completions",
    description:
      "Context-aware completions at a cursor position - the real Motely vocabulary (jokers, vouchers, tags, bosses, decks, stakes, fields, keywords).",
    inputSchema: {
      type: "object",
      properties: {
        text: { type: "string", description: "The full JAML document." },
        line: { type: "number", description: "0-based cursor line (ignored when offset is given)." },
        character: { type: "number", description: "0-based cursor column (ignored when offset is given)." },
        offset: { type: "number", description: "Absolute character offset into text." },
      },
      required: ["text"],
    },
    async call(args) {
      const text = String(args.text ?? "");
      const items = getCompletions(text, resolveOffset(args));
      if (items.length === 0) return textResult("no completions at this position");
      const lines = items.map((c) => {
        const doc = c.documentation ? ` - ${c.documentation}` : c.detail ? ` - ${c.detail}` : "";
        const ins = c.insertText && c.insertText !== c.label ? ` (insert: ${c.insertText})` : "";
        return `[${c.kind}] ${c.label}${ins}${doc}`;
      });
      return textResult(lines.join("\n"));
    },
  },
  {
    name: "jaml_hover",
    description: "Hover documentation for the JAML element at a cursor position.",
    inputSchema: {
      type: "object",
      properties: {
        text: { type: "string", description: "The full JAML document." },
        line: { type: "number", description: "0-based cursor line (ignored when offset is given)." },
        character: { type: "number", description: "0-based cursor column (ignored when offset is given)." },
        offset: { type: "number", description: "Absolute character offset into text." },
      },
      required: ["text"],
    },
    async call(args) {
      const text = String(args.text ?? "");
      const hover = getHover(text, resolveOffset(args));
      return textResult(hover ? hover.markdown : "no hover info at this position");
    },
  },
  {
    name: "jaml_context",
    description:
      "Classify the editing context at a cursor position with active key, prefix, and value names. Useful before asking for completions.",
    inputSchema: {
      type: "object",
      properties: {
        text: { type: "string", description: "The full JAML document." },
        line: { type: "number", description: "0-based cursor line (ignored when offset is given)." },
        character: { type: "number", description: "0-based cursor column (ignored when offset is given)." },
        offset: { type: "number", description: "Absolute character offset into text." },
      },
      required: ["text"],
    },
    async call(args) {
      const text = String(args.text ?? "");
      return textResult(JSON.stringify(getContext(text, resolveOffset(args)), null, 2));
    },
  },
  {
    name: "jaml_vocab",
    description:
      "List the real JAML vocabulary. Without arguments: grammar shape (root keys, clause keys, enum groups). With `kind`: every valid value for that enum.",
    inputSchema: {
      type: "object",
      properties: {
        kind: { type: "string", description: "Enum group name, e.g. 'joker', 'voucher', 'tag', 'boss', 'deck', 'stake'. Omit for an overview." },
      },
    },
    async call(args) {
      const kind = args.kind ? String(args.kind) : null;
      if (kind) {
        const hit = Object.entries(GRAMMAR.enums).find(([k]) => k.toLowerCase() === kind.toLowerCase());
        if (!hit) {
          return textResult(`unknown vocab kind "${kind}". available: ${Object.keys(GRAMMAR.enums).join(", ")}`);
        }
        return textResult(`${hit[0]} (${hit[1].length}):\n${hit[1].join("\n")}`);
      }
      const overview = {
        rootKeys: Object.keys(GRAMMAR.root),
        clauseKeys: Object.keys(GRAMMAR.clauses),
        enumGroups: Object.fromEntries(Object.entries(GRAMMAR.enums).map(([k, v]) => [k, v.length])),
      };
      return textResult(JSON.stringify(overview, null, 2));
    },
  },
];

const TOOL_BY_NAME = new Map(TOOLS.map((t) => [t.name, t]));

function send(message) {
  process.stdout.write(JSON.stringify(message) + "\n");
}

function respond(id, result) {
  send({ jsonrpc: "2.0", id, result });
}

function respondError(id, code, message) {
  send({ jsonrpc: "2.0", id, error: { code, message } });
}

async function handle(message) {
  const { id, method, params } = message;
  const isNotification = id === undefined || id === null;

  try {
    switch (method) {
      case "initialize":
        respond(id, {
          protocolVersion: params?.protocolVersion ?? PROTOCOL_VERSION,
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
        });
        return;
      case "ping":
        respond(id, {});
        return;
      case "tools/list":
        respond(id, {
          tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
        });
        return;
      case "tools/call": {
        const tool = TOOL_BY_NAME.get(params?.name ?? "");
        if (!tool) {
          respondError(id, -32602, `unknown tool: ${params?.name}`);
          return;
        }
        respond(id, await tool.call(params?.arguments ?? {}));
        return;
      }
      default:
        if (!isNotification) respondError(id, -32601, `method not found: ${method}`);
    }
  } catch (error) {
    if (!isNotification) {
      respond(id, {
        content: [{ type: "text", text: `tool error: ${error instanceof Error ? error.message : String(error)}` }],
        isError: true,
      });
    }
  }
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let message;
  try {
    message = JSON.parse(trimmed);
  } catch {
    respondError(null, -32700, "parse error");
    return;
  }
  void handle(message);
});
