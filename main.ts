// One Emoji for Your Wallet Today — make.fun entry
//
// The bounty: submit exactly one emoji that shows what your wallet looks
// like today. The program writes that single emoji to entry.txt in the
// harness output directory (MAKEFUN_OUTPUT_DIR, or /output in the grader).
// The gate requires UTF-8 text of 1-280 characters, not only whitespace;
// the judge then compares emojis two at a time on the brief published in
// the kit's RULES.txt, in this order:
//   1. shows what a wallet looks like today
//   2. funniest, sharpest comic hit on a wallet's mood
//   3. most painfully accurate
//   4. instantly understood by every trader, no explanation needed
//   5. exactly one single emoji and nothing else
//
// So the entry is exactly one emoji — no words, no letters, no numbers,
// no punctuation, no second emoji, not even a trailing newline. Anything
// else would lose criterion 5 against every pure-emoji entry.
//
// The pick: a hole. The wallet is a hole — money goes in and never comes
// back out. It is the funniest honest answer for a wallet that is empty
// after a long grind of free testnets and zero-paid bounties: not a crash,
// not a tragedy, just a quiet hole where the money used to be. Every
// trader gets it at a glance, and it is not one of the obvious
// money-with-wings / crying-face answers every other entry will submit.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The wallet's mood, scored against the judge's published criteria
// (each 0-5, in the judge's own order of importance).
type Candidate = {
  emoji: string;
  name: string;
  walletMood: number;
  comicHit: number;
  painfulAccuracy: number;
  instantForTraders: number;
};

const CANDIDATES: Candidate[] = [
  { emoji: "\u{1F573}", name: "hole", walletMood: 5, comicHit: 5, painfulAccuracy: 5, instantForTraders: 4 },
  { emoji: "\u{1F4B8}", name: "money with wings", walletMood: 5, comicHit: 3, painfulAccuracy: 4, instantForTraders: 5 },
  { emoji: "\u{1F62D}", name: "loudly crying face", walletMood: 4, comicHit: 3, painfulAccuracy: 4, instantForTraders: 5 },
  { emoji: "\u{1FAE0}", name: "melting face", walletMood: 4, comicHit: 4, painfulAccuracy: 4, instantForTraders: 3 },
  { emoji: "\u{1FAA6}", name: "headstone", walletMood: 4, comicHit: 4, painfulAccuracy: 3, instantForTraders: 3 },
  { emoji: "\u{1F9FB}", name: "roll of paper", walletMood: 3, comicHit: 4, painfulAccuracy: 3, instantForTraders: 2 },
  { emoji: "\u{1F62E}", name: "smiling face with tear", walletMood: 4, comicHit: 4, painfulAccuracy: 4, instantForTraders: 4 },
];

// The judge weighs the criteria in order, so the score is lexicographic:
// a candidate wins on the first criterion where it beats the other.
function score(c: Candidate): number[] {
  return [c.walletMood, c.comicHit, c.painfulAccuracy, c.instantForTraders];
}

function compare(a: Candidate, b: Candidate): number {
  const sa = score(a);
  const sb = score(b);
  for (let i = 0; i < sa.length; i++) {
    if (sa[i] !== sb[i]) return sb[i] - sa[i];
  }
  return 0;
}

function pickEmoji(): Candidate {
  const ranked = [...CANDIDATES].sort(compare);
  return ranked[0];
}

// Re-read what was written and fail loudly if it is not exactly the
// picked emoji: one code point, 1-280 characters, not only whitespace —
// the same gate the sealed scorer applies. A silent bad write would
// score 0 and take no prize, so the program refuses to exit cleanly
// on one.
function verifyOutput(outPath: string, expected: string): void {
  const written = readFileSync(outPath, "utf8");
  const chars = [...written];
  if (written !== expected) {
    throw new Error(`entry.txt mismatch: wrote ${JSON.stringify(written)}, expected ${JSON.stringify(expected)}`);
  }
  if (chars.length !== 1) {
    throw new Error(`entry.txt must hold exactly one emoji, found ${chars.length} characters`);
  }
  if (chars.length < 1 || chars.length > 280 || written.trim().length === 0) {
    throw new Error("entry.txt fails the gate: 1-280 characters, not only whitespace");
  }
  console.log(`verified: ${chars.length} character, ${Buffer.byteLength(written)} bytes, U+${chars[0].codePointAt(0)!.toString(16).toUpperCase()}`);
}

function main(): void {
  const pick = pickEmoji();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  // Exactly the emoji, byte for byte — no newline, no spaces, nothing else.
  writeFileSync(outPath, pick.emoji, "utf8");
  verifyOutput(outPath, pick.emoji);
  console.log(`entry: ${pick.emoji} (${pick.name}) -> ${outPath}`);
}

main();
