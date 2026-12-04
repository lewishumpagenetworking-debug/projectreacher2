// Style guide card (Appearance tab). Content and logic live in style-guide.js.
import { $, esc } from "./dom.js";
import { getData, saveData } from "./data.js";
import {
  STYLE_RULES, CAPSULE, OUTFITS, HAIRCUTS, BARBER_ASK, CURL_CARE,
  styleState, capsuleProgress, haircutStatus
} from "./style-guide.js";

const todayISO = () => new Date().toLocaleDateString("en-CA");
const nice = iso => new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function renderStyleGuide(data) {
  const el = $("styleGuideCard");
  if (!el) return;
  const open = [...el.querySelectorAll("details")].map(d => d.open);
  const { owned } = styleState(data);
  const prog = capsuleProgress(data);
  const cut = haircutStatus(data, todayISO());

  const cutLine = !cut.last
    ? "No cut logged yet. Tap below on the day you get one."
    : cut.state === "fresh"
      ? `Last cut ${nice(cut.last)} (${cut.days} days ago). Next one from ${nice(cut.dueFrom)}.`
      : cut.state === "due"
        ? `Due now: last cut ${cut.days} days ago. Book by ${nice(cut.dueBy)}.`
        : `Overdue: last cut ${cut.days} days ago.`;

  const item = i => `
    <button type="button" class="skin-toggle${owned[i.key] ? " is-on" : ""}" data-style-own="${i.key}" aria-pressed="${!!owned[i.key]}">
      <span class="style-item"><span>${esc(i.label)}</span><span class="small">${esc(i.detail)}</span></span>
      <span class="skin-toggle-state">${owned[i.key] ? "Owned ✓" : i.price ? `~£${i.price}` : "Later"}</span>
    </button>`;

  el.innerHTML = `
    <div class="section-title"><h2>Style &amp; Hair</h2><span class="protocol-score">${prog.owned}/${prog.total}</span></div>
    <p class="small">Casual old money: understated, fitted, noticeably sharp. Tick pieces as you buy them.${prog.remaining ? ` About £${prog.remaining} left on the core capsule.` : " Core capsule complete."}</p>

    <h3>Haircut</h3>
    <div class="protocol-item ${cut.state === "overdue" ? "is-off" : cut.state === "fresh" ? "is-on" : ""}"><span>Curly top, low taper</span><span class="skin-toggle-state">${cut.last ? `${cut.days}d` : "—"}</span></div>
    <p class="small">${esc(cutLine)}</p>
    <button type="button" class="secondary" data-style-cut>Got a haircut today</button>

    <h3>Outfit formulas</h3>
    <div class="protocol-list">${OUTFITS.map(o => `<div class="history-item"><strong class="skin-insight-name">${esc(o.name)}</strong><br><span class="small">${esc(o.formula)}</span></div>`).join("")}</div>

    <details class="more-detail">
      <summary>Core capsule (~£285)</summary>
      <div class="protocol-list">${CAPSULE.filter(i => i.phase === 1).map(item).join("")}</div>
    </details>
    <details class="more-detail">
      <summary>Second round</summary>
      <div class="protocol-list">${CAPSULE.filter(i => i.phase === 2).map(item).join("")}</div>
    </details>
    <details class="more-detail">
      <summary>Style rules</summary>
      <div class="small">${STYLE_RULES.map(r => `<p>${esc(r)}</p>`).join("")}</div>
    </details>
    <details class="more-detail">
      <summary>Haircut options and curl care</summary>
      <div class="small">
        ${HAIRCUTS.map(h => `<p><strong>${esc(h.name)}${h.pick ? " (the pick)" : ""}.</strong> ${esc(h.why)}</p>`).join("")}
        <p><strong>Tell the barber:</strong> "${esc(BARBER_ASK)}"</p>
        ${CURL_CARE.map(c => `<p>${esc(c)}</p>`).join("")}
        ${cut.last ? `<button type="button" class="secondary" data-style-undo-cut>Remove last logged cut (${esc(nice(cut.last))})</button>` : ""}
      </div>
    </details>`;
  el.querySelectorAll("details").forEach((d, i) => { if (open[i]) d.open = true; });
}

function update(mutator) {
  const data = getData();
  const s = styleState(data);
  mutator(s);
  data.styleGuide = s;
  saveData(data);
  renderStyleGuide(data);
}

export function setupStyleGuideEventDelegation() {
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#styleGuideCard")) return;
    const own = e.target.closest("[data-style-own]");
    if (own) return update(s => {
      const k = own.dataset.styleOwn;
      if (s.owned[k]) delete s.owned[k]; else s.owned[k] = true;
    });
    if (e.target.closest("[data-style-cut]")) return update(s => {
      const t = todayISO();
      if (!s.haircuts.includes(t)) s.haircuts.push(t);
    });
    if (e.target.closest("[data-style-undo-cut]")) return update(s => { s.haircuts.sort().pop(); });
  });
}
