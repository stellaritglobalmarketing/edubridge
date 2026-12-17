import assert from "node:assert/strict";
import { labelAnswer as L, buildFactSheet, verifyNumbers } from "./cognitive.mjs";
const base = { status: "correct", visited: true, timeSec: 50, confidence: "sure", firstChoiceCorrect: true, changes: 0 };
assert.equal(L(base), "mastered");
assert.equal(L({ ...base, confidence: "unsure" }), "fragile");
assert.equal(L({ ...base, timeSec: 150 }), "fragile");
assert.equal(L({ ...base, confidence: "guess" }), "lucky");
assert.equal(L({ ...base, timeSec: 6 }), "lucky");
assert.equal(L({ ...base, status: "wrong", firstChoiceCorrect: false }), "misconception");
assert.equal(L({ ...base, status: "wrong", firstChoiceCorrect: false, confidence: "unsure", timeSec: 12 }), "rushed");
assert.equal(L({ ...base, status: "wrong", firstChoiceCorrect: false, confidence: "unsure", timeSec: 200 }), "struggled");
assert.equal(L({ ...base, status: "wrong", firstChoiceCorrect: false, confidence: "unsure", timeSec: 60 }), "knowledge_gap");
assert.equal(L({ ...base, status: "wrong", firstChoiceCorrect: true, changes: 1 }), "second_guessed");
assert.equal(L({ status: "skipped", visited: true, timeSec: 30 }), "avoided");
assert.equal(L({ status: "skipped", visited: false, timeSec: 0 }), "not_attempted");
const A = [
  { id: 1, subject: "Physics", chapter: "Optics", ...base },
  { id: 2, subject: "Physics", chapter: "Optics", ...base, status: "wrong", firstChoiceCorrect: false },
  { id: 3, subject: "Chemistry", chapter: "Equilibrium", ...base, status: "wrong", firstChoiceCorrect: false, confidence: "unsure", timeSec: 10 },
  { id: 4, subject: "Chemistry", chapter: "Equilibrium", status: "skipped", visited: false, timeSec: 0 },
];
const f = buildFactSheet(A);
assert.equal(f.overall.score, 4 - 1 - 1);
assert.equal(f.overall.marksLost, 5 + 5 + 4);
assert.equal(f.topChapters[0].chapter, "Equilibrium");
assert.equal(f.chapters.find(c => c.chapter === "Optics").dominantIssue, "misconception");
assert.equal(verifyNumbers({ headline: `You lost ${f.overall.marksLost} marks` }, f).ok, true);
assert.equal(verifyNumbers({ headline: "You lost 999 marks" }, f).ok, false);
console.log("all tests passed");
