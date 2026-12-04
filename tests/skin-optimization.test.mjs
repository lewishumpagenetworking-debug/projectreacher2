import test from "node:test";
import assert from "node:assert/strict";
import { SKIN_OPT_CARDS } from "../js/skin-optimization.js";
import { inline, renderBlock } from "../js/render-skin-optimization.js";

test("all 8 skin optimization cards are present in order", () => {
  assert.deepEqual(SKIN_OPT_CARDS.map(c => c.title), [
    "Core Routine", "Acne Treatment Framework", "Retinoids & Photoaging",
    "Pigmentation, Redness & Texture", "GHK-Cu & Regenerative Peptides",
    "Isotretinoin & Low-Dose Protocols", "Hormonal Acne & Antiandrogens", "Acne Scars & Procedures"
  ]);
  for (const c of SKIN_OPT_CARDS) assert.ok(c.blocks.length > 5, c.title);
});

test("every table row matches its header width", () => {
  for (const c of SKIN_OPT_CARDS) for (const b of c.blocks) if (b.type === "table")
    for (const r of b.rows) assert.equal(r.length, b.head.length, `${c.title}: ${r[0]}`);
});

test("bold markers become <strong> and text is escaped", () => {
  assert.equal(inline("**SPF** <x> & y"), "<strong>SPF</strong> &lt;x&gt; &amp; y");
  const html = renderBlock({ type: "table", head: ["A", "B"], rows: [["1", "2"]] });
  assert.match(html, /data-label="B">2</);
});

test("decision tree keeps its nested options", () => {
  const tree = SKIN_OPT_CARDS[6].blocks.find(b => b.type === "ol" && b.items.some(i => typeof i === "object"));
  assert.equal(tree.items.find(i => typeof i === "object").sub.length, 3);
});
