// Indonesia in One Line — writes a single vivid line about Indonesia to
// $MAKEFUN_OUTPUT_DIR/entry.txt (or /output/entry.txt as a fallback).
// Node 22, standard library only. No network, no randomness, no dates:
// the same input always produces the same output file.
//
// The line lives in entry.txt next to this script. This program reads it,
// checks it against the bounty gate (1-280 characters, exactly one line),
// and writes it out with a trailing newline, mode 0644.

import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Upper bound of the bounty gate, in characters (code points, so the
// em dash in the line counts as one character, not three bytes).
const MAX_CHARS = 280;

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Locate entry.txt relative to this script, not the working directory,
// so the program works no matter where the grader invokes it from.
const scriptDir = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(scriptDir, "entry.txt");

let rawText;
try {
  rawText = readFileSync(sourcePath, "utf8");
} catch (err) {
  fail(`could not read entry.txt next to main.ts (${err.code ?? err.message})`);
}

// Strip one trailing newline (and any carriage return) for validation;
// the stored file ends with a newline, but the line itself must not
// contain one anywhere else.
const line = rawText.replace(/\r?\n$/, "");

if (line.trim().length === 0) {
  fail("the line in entry.txt is blank — it must say something about Indonesia");
}

// Count characters as code points so multi-byte characters (like —)
// are measured the way the bounty gate measures them.
const charCount = [...line].length;

if (charCount < 1 || charCount > MAX_CHARS) {
  fail(
    `line is ${charCount} characters, outside the 1-${MAX_CHARS} character gate`
  );
}

if (line.includes("\n") || line.includes("\r")) {
  fail("line must be exactly one line (no embedded newline or carriage return — join it into a single line first)");
}

// Decide where the output goes. The grader sets MAKEFUN_OUTPUT_DIR;
// /output is the documented fallback when it is absent.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outPath = join(outDir, "entry.txt");

// Write the line with a single trailing newline, matching the entry
// file's own shape, then lock the permissions down to 0644.
writeFileSync(outPath, `${line}\n`, "utf8");
chmodSync(outPath, 0o644);

console.log(`wrote ${charCount} characters to ${outPath}`);
