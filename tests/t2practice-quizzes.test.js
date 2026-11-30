const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const logic = require("../logic.js");

function loadSubj() {
  const src = fs.readFileSync(path.join(__dirname, "..", "data.js"), "utf8");
  return new Function(src + "; return SUBJ;")();
}

const IDS = { gmT2p: "Grade 11", pr1T2p: "Grade 11", pr2T2p: "Grade 12", cescT2p: "Grade 12", entT2p: "Grade 12" };

test("Term 2 exam practice quizzes: 40 hashed items, balanced keys, no answers in data.js", () => {
  const SUBJ = loadSubj();
  const names = new Set();
  for (const [sid, g] of Object.entries(IDS)) {
    const q = SUBJ[sid];
    assert.ok(q, sid);
    assert.equal(q.g, g);
    assert.equal(q.d, "2026-12-01");
    assert.equal(q.items.length, 40);
    assert.match(q.n, /— Term 2 Exam Practice$/);
    assert.ok(q.n.length <= 80, q.n + " len " + q.n.length);
    names.add(q.n);
    const letters = [0, 0, 0, 0];
    q.items.forEach((it, i) => {
      assert.equal(it.c.length, 4, sid + " item " + i);
      assert.equal(new Set(it.c).size, 4, sid + " item " + i + " unique");
      assert.match(it.k, /^[0-9a-f]{8}$/);
      for (const k of ["answer", "a", "why", "answer_letter"]) assert.equal(Object.prototype.hasOwnProperty.call(it, k), false);
      let hit = -1, matches = 0;
      for (let v = 0; v < 4; v++) if (logic.answerKeyHash(sid, i, v) === it.k) { matches++; hit = v; }
      assert.equal(matches, 1, sid + " item " + i);
      letters[hit]++;
      const lens = it.c.map((s) => s.length), mx = Math.max(...lens);
      assert.ok(!(lens[hit] === mx && lens.filter((l) => l === mx).length === 1), sid + " item " + i + " correct is single longest");
    });
    assert.deepEqual(letters, [10, 10, 10, 10], sid);
    const tb = [...new Set(q.items.map((x) => x.t))].map((t) => t + ": 40/40").join("; ");
    assert.ok(tb.length <= 500, sid + " topic breakdown fits the 500-char Scores cell");
  }
  assert.equal(names.size, 5);
  const blob = JSON.stringify(Object.keys(IDS).map((k) => SUBJ[k])).toLowerCase();
  for (const phrase of ["private teacher", "teacher key", "answer_letter", "(correct)", "why:"]) assert.equal(blob.includes(phrase), false, phrase);
  // earlier quizzes unchanged
  assert.equal(SUBJ.gm5.items.length, 20);
  assert.equal(SUBJ.ent5.d, "2026-11-27");
  assert.equal(SUBJ.gm.items.length, 80);
});
