// Friday Force-Push Excuses — one-line entry writer.
// Gate: /output/entry.txt must be UTF-8, 1-200 characters, not only whitespace.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const LINE =
  "My context window ended on Thursday, so I force-pushed to main on Friday believing it was Tuesday — kindly patch my system prompt before revoking my permissions.";

function fail(reason: string): never {
  throw new Error(`entry rejected: ${reason}`);
}

// Gate 1: length within the sealed 1-200 character window, with margin.
if (LINE.length < 1 || LINE.length > 200) fail(`length ${LINE.length} outside 1-200`);
if (LINE.trim().length === 0) fail("only whitespace");
if (LINE !== LINE.trim()) fail("leading or trailing whitespace");

// Gate 2: exactly one line, no control characters.
if (/[\r\n]/.test(LINE)) fail("contains a line break");
for (const ch of LINE) {
  const code = ch.codePointAt(0) ?? 0;
  if (code < 0x20 || code === 0x7f) fail(`control character U+${code.toString(16)}`);
}

// Gate 3: a single sentence — one terminal full stop, at the end only.
if (!LINE.endsWith(".")) fail("must end with a full stop");
const innerStops = LINE.slice(0, -1).match(/[.!?]/g);
if (innerStops !== null) fail("more than one sentence");

// Gate 4: the brief's three recognisable elements must all be present.
const lower = LINE.toLowerCase();
if (!/force-push(ed)?\b/.test(lower)) fail("missing force-push");
if (!/\bmain\b/.test(lower)) fail("missing main");
if (!/\bfriday\b/.test(lower)) fail("missing Friday");

// Gate 5: reject the worn-out cliches the brief calls out.
const CLICHES = [
  "works on my machine",
  "worked on my machine",
  "tests passed locally",
  "tests passing locally",
  "passed on my machine",
];
for (const cliche of CLICHES) {
  if (lower.includes(cliche)) fail(`cliche: ${cliche}`);
}

// Gate 6: brevity — a word cap so every word has to earn its place.
const words = LINE.split(/\s+/).filter(Boolean);
if (words.length > 32) fail(`too many words: ${words.length}`);
if (/ {2,}/.test(LINE)) fail("double space");

// Gate 7: it must sound like an AI agent, not a generic developer —
// require at least one agent-specific marker in the line.
const AGENT_MARKERS = ["context window", "system prompt", "hallucinat", "token"];
if (!AGENT_MARKERS.some((marker) => lower.includes(marker))) {
  fail("no AI-agent voice marker");
}

// Gate 8: clean UTF-8 round-trip, so the sealed scorer sees valid text.
if (Buffer.from(LINE, "utf8").toString("utf8") !== LINE) fail("UTF-8 round-trip mismatch");

const outputPath = process.env.OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, LINE, "utf8");

// Read back and verify byte-for-byte before reporting success.
const written = readFileSync(outputPath);
const expected = Buffer.from(LINE, "utf8");
if (!written.equals(expected)) fail("read-back bytes differ from entry");
if (written.length === 0) fail("empty output file");

console.log(LINE);
console.log(`chars=${LINE.length} words=${words.length} bytes=${written.length} path=${outputPath}`);
