// Skin Optimization card (Appearance tab): 8 collapsible reference cards.
// Content lives in skin-optimization.js; nothing here is saved.
import { $, esc } from "./dom.js";
import { SKIN_OPT_CARDS, SKIN_OPT_INTRO } from "./skin-optimization.js";

const WARN = /NOT Evidence|Warning|Safety Flags|Red Flags/i;

/** Escape, then turn **bold** into <strong>. */
export function inline(text) {
  return esc(text).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

function list(tag, items) {
  return `<${tag} class="skinopt-list">${items.map(i => typeof i === "string"
    ? `<li>${inline(i)}</li>`
    : `<li>${inline(i.text)}<ul class="skinopt-list">${i.sub.map(s => `<li>${inline(s)}</li>`).join("")}</ul></li>`).join("")}</${tag}>`;
}

function table(b) {
  return `<div class="skinopt-table"><table>
    <thead><tr>${b.head.map(h => `<th scope="col">${inline(h)}</th>`).join("")}</tr></thead>
    <tbody>${b.rows.map(r => `<tr>${r.map((c, i) => `<td data-label="${esc(b.head[i] || "")}">${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}

export function renderBlock(b) {
  switch (b.type) {
    case "h": return `<h4 class="skinopt-h${WARN.test(b.text) ? " is-warn" : ""}">${inline(b.text)}</h4>`;
    case "p": return `<p class="skinopt-p">${inline(b.text)}</p>`;
    case "note": return `<p class="skinopt-note">${inline(b.text)}</p>`;
    case "ul": return list("ul", b.items);
    case "ol": return list("ol", b.items);
    case "table": return table(b);
    default: return "";
  }
}

export function renderSkinOptimization() {
  const el = $("skinOptimizationCard");
  if (!el || el.dataset.rendered) return; // static content: render once, keeps open cards open
  el.dataset.rendered = "1";
  el.innerHTML = `
    <p class="eyebrow">REFERENCE</p>
    <div class="section-title"><h2>Skin Optimization</h2><span class="protocol-score">${SKIN_OPT_CARDS.length}</span></div>
    <p class="small">${esc(SKIN_OPT_INTRO)}</p>
    <div class="skinopt-cards">${SKIN_OPT_CARDS.map((c, i) => `
      <details class="skinopt-card">
        <summary>
          <span class="skinopt-num">${String(i + 1).padStart(2, "0")}</span>
          <span class="skinopt-title"><span>${esc(c.title)}</span><span class="small">${esc(c.hint)}</span></span>
          <span class="skinopt-chev" aria-hidden="true">+</span>
        </summary>
        <div class="skinopt-body">${c.blocks.map(renderBlock).join("")}</div>
      </details>`).join("")}</div>`;
}
