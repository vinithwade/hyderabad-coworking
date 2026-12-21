"use strict";
const paths = {
  compass: '<circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-3 6-6 3 3-6z"/>',
  heart: '<path d="M20.6 5.7a5.6 5.6 0 0 0-8 0l-.6.7-.7-.7a5.6 5.6 0 0 0-8 8L12 22l8.6-8.3a5.7 5.7 0 0 0 0-8Z"/>',
  compare: '<rect x="2" y="4" width="7.5" height="16" rx="1.6"/><rect x="14.5" y="4" width="7.5" height="16" rx="1.6"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  rupee: '<path d="M6 4h13M6 9h13M6 4h4a5 5 0 0 1 0 10H6l8 7"/>',
  star: '<path d="m12 2 3.05 6.4 7 1-5.1 4.92 1.2 7.08L12 18l-6.15 3.4 1.2-7.08L2 9.4l7-1z"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.8"/><path d="m16.5 16.5 5 5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.8M3 12h.8M3 19h.8"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
  sort: '<path d="M7 3v18m-4-14 4-4 4 4m6 14V3m-4 14 4 4 4-4"/>',
  link: '<path d="M14 3h7v7m0-7L11 13M9 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24">${paths[name]}</svg>`;
document.querySelectorAll("[data-icon]").forEach(el => el.outerHTML = icon(el.dataset.icon));

const $ = id => document.getElementById(id);
const cards = $("cards");
const modal = $("modal");
const byId = new Map(spaces.map(space => [space.id, space]));
const selected = new Set();
const saved = new Set();
const limit = 3;
let onlySaved = false;
const storageKey = "deskscout-hyderabad-saved";
try {
  const ids = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(ids)) ids.filter(id => byId.has(id)).forEach(id => saved.add(id));
} catch { /* Browser storage is optional. */ }

const escapeText = str => String(str).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const label = s => escapeText(s.name + ", " + s.area);
const date = s => new Date(s.checked + "T00:00:00Z").toLocaleDateString("en-GB", {
  timeZone: "UTC", day: "numeric", month: "short", year: "numeric"
});
const photo = s => `<img src="assets/spaces/${escapeText(s.photo)}" alt="" loading="lazy">`;
const source = s => `<a href="${escapeText(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="Source for ${label(s)} at ${escapeText(s.source)}">${escapeText(s.source)} ${icon("link")}</a>`;
const money = s => s.dayINR === null ? '<strong class="unknown">Unknown</strong><small> / day</small>'
  : `${s.startingAt ? "<small>From </small>" : ""}<strong>₹${s.dayINR.toLocaleString("en-IN")}</strong><small> / day</small>`;
const score = s => s.rating === null ? '<span class="unknown">Unknown</span>' : s.rating.toFixed(1);
const reviews = s => s.reviews === null ? "Unknown" : `${s.reviews} review${s.reviews === 1 ? "" : "s"}`;
const tax = s => s.source === "GoFloaters" ? "18% extra" : "Unknown";
const compareText = id => selected.has(id) ? icon("check") + "Added" : icon("plus") + "Compare";
function compareButton(s) {
  return `<button class="add" data-action="add" data-id="${s.id}" aria-label="Compare ${label(s)}" aria-pressed="${selected.has(s.id)}">${compareText(s.id)}</button>`;
}

function card(s) {
  return `<article>
    <div class="cover">
      ${photo(s)}
      <span class="badge ${s.rating === null ? "unrated" : ""}" title="${s.rating === null ? "Rating unknown" : "Google rating · " + reviews(s)}">
        ${icon("star")}<span class="sr">Rating </span>${score(s)}
      </span>
      <button class="round save" aria-label="Save ${label(s)}" aria-pressed="${saved.has(s.id)}" data-action="save" data-id="${s.id}">${icon("heart")}</button>
    </div>
    <div class="body">
      <div class="identity">
        <h3><button class="details" data-action="details" data-id="${s.id}">${escapeText(s.name)}</button></h3>
        <p class="area">${icon("pin")} ${escapeText(s.area)}</p>
      </div>
      <div class="deal"><div class="price">${money(s)}</div>${compareButton(s)}</div>
      <div class="meta">${source(s)}<span>Checked <time datetime="${s.checked}">${date(s)}</time></span></div>
    </div>
  </article>`;
}

// Shorter labels keep native controls legible on small screens.
const compact = matchMedia("(max-width: 630px)");
function sizeLabels() {
  $("price").options[0].text = compact.matches ? "Day price" : "Day pass price";
  $("price").querySelector('[value="unknown"]').text = compact.matches ? "Unknown" : "Unknown price";
  $("rating").querySelector('[value="unknown"]').text = compact.matches ? "Unknown" : "Unknown rating";
  $("query").placeholder = compact.matches ? "Space or area" : "Search spaces or areas";
}
compact.addEventListener("change", sizeLabels);
sizeLabels();

const fields = ["query", "area", "price", "rating"];
for (const area of [...new Set(spaces.map(s => s.area))].sort()) $("area").add(new Option(area, area));
function render() {
  const filter = Object.fromEntries(fields.map(key => [key, $(key).value.trim()]));
  const active = Object.values(filter).some(Boolean);
  $("clear").hidden = !active;
  const collection = onlySaved ? spaces.filter(s => saved.has(s.id)) : spaces;
  const rows = findSpaces(collection, { ...filter, sort: $("sort").value });
  $("matches").textContent = `${rows.length} ${onlySaved ? "saved " : ""}${rows.length === 1 ? "space" : "spaces"}`;
  $("saveCount").textContent = saved.size ? ` (${saved.size})` : "";
  const emptySaved = onlySaved && !saved.size;
  cards.innerHTML = rows.length ? rows.map(card).join("") : `
    <div class="empty">${icon(emptySaved ? "heart" : "search")}
      <h3>${emptySaved ? "No saved spaces yet" : "No matching spaces"}</h3>
      <p>${emptySaved ? "Use the heart on a space to save it here." : "Try another name or adjust your filters."}</p>
      <button class="primary" data-action="${emptySaved ? "browse" : "reset"}">${emptySaved ? "Explore spaces" : "Clear filters"}</button>
    </div>`;
}

function switchPage(showSaved) {
  onlySaved = showSaved;
  $(showSaved ? "saved" : "explore").setAttribute("aria-current", "page");
  $(showSaved ? "explore" : "saved").removeAttribute("aria-current");
  $("filters").reset();
  render();
  window.scrollTo(0, 0);
}

function refreshComparison() {
  $("count").textContent = selected.size;
  document.querySelectorAll(".add").forEach(b => {
    b.setAttribute("aria-pressed", selected.has(b.dataset.id));
    b.innerHTML = compareText(b.dataset.id);
  });
  $("tray").hidden = !selected.size;
  document.body.classList.toggle("choosing", selected.size > 0);
  $("tray").innerHTML = `<div class="thumbs">${[...selected].map(id => {
    const s = byId.get(id);
    return `<button data-action="remove" data-id="${id}" title="Remove ${label(s)}" aria-label="Remove ${label(s)}">${photo(s)}${icon("x")}</button>`;
  }).join("")}</div><b>${selected.size} of ${limit} selected</b>
    <button class="clear-all" data-action="clear-all">Clear</button>
    <button class="primary" data-action="compare">Compare ${icon("compare")}</button>`;
}

function show(html, type) {
  modal.className = type;
  $("content").innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function dataInfo() {
  show(`<h2 id="modal-title">About the data</h2>
    <p>This selection covers some coworking spaces in Hyderabad. It is not a complete directory.</p>
    <h3>Day pass prices</h3>
    <p>Prices are in rupees per person for one day. GoFloaters lists rates before 18% GST and may show discounts. “From” marks a starting price. Check the source for current rates and availability.</p>
    <h3>Ratings</h3>
    <p>Scores are Google ratings out of five as displayed on individual GoFloaters pages. Open a space to see its review count. A high score can reflect very few reviews.</p>
    <h3>Sources and dates</h3>
    <p>Each card links to the public listing used for its data. Photos are from the operators or GoFloaters and may be illustrative. The date records our last check. Unknown means the source did not confirm a value.</p>`, "about");
}
function details(s) {
  show(`<div class="large-photo">${photo(s)}</div>
    <div class="detail-body"><h2 id="modal-title">${escapeText(s.name)}</h2>
    <p class="area">${icon("pin")}${escapeText(s.area)}, Hyderabad</p>
    <dl>
      <dt>Workspace</dt><dd>${escapeText(s.desk)}</dd>
      <dt>Day pass</dt><dd>${money(s)}</dd>
      <dt>GST</dt><dd>${tax(s)}</dd>
      <dt>Google rating</dt><dd>${score(s)}${s.rating === null ? "" : " / 5 · " + reviews(s)}</dd>
    </dl>
    <p>${escapeText(s.note || "GoFloaters shows this day rate and Google rating. Confirm the current price and availability before booking.")}</p>
    <div class="meta">${source(s)}<span>Last checked ${date(s)}</span></div>
    ${compareButton(s)}</div>`, "detail");
}
function comparison() {
  const rows = [...selected].map(id => byId.get(id));
  const facts = [
    ["Area", s => escapeText(s.area)], ["Day pass", money], ["GST", tax],
    ["Google rating", s => s.rating === null ? score(s) : `<span class="stars">${icon("star")}${score(s)} / 5</span>`],
    ["Reviews", reviews], ["Workspace", s => escapeText(s.desk)],
    ["Source", source], ["Last checked", date],
  ];
  show(`<h2 id="modal-title">Compare spaces</h2>
    <p>${!rows.length ? "Choose up to three spaces using + Compare on their cards." : rows.length === 1 ? "Choose another space to compare side by side." : "Prices are per person. Unknown values were unavailable from the source."}</p>
    ${rows.length === 3 ? '<p class="scroll-hint">Swipe the table to see all three spaces →</p>' : ""}
    ${rows.length ? `<div class="table-wrap" tabindex="0"><table aria-label="Selected workspaces">
      <thead><tr><td></td>${rows.map(s => `<th scope="col"><div class="mini">${photo(s)}
        <button class="round" data-action="remove" data-id="${s.id}" aria-label="Remove ${label(s)}">${icon("x")}</button></div>${escapeText(s.name)}</th>`).join("")}</tr></thead>
      <tbody>${facts.map(([key, value]) => `<tr><th scope="row">${key}</th>${rows.map(s => `<td>${value(s)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div>` : ""}
    <div class="actions">${rows.length ? '<button data-action="clear-all">Clear comparison</button>' : ""}
    <button data-action="close" class="primary">${rows.length && rows.length < limit ? "Add a space" : "Back to spaces"}</button></div>`, "comparison");
}

let timeout;
function notify(text) {
  clearTimeout(timeout);
  $("message").textContent = text;
  timeout = setTimeout(() => $("message").textContent = "", 3200);
}
document.addEventListener("click", event => {
  const b = event.target.closest("[data-action]");
  if (!b) return;
  const {action, id} = b.dataset;
  switch (action) {
    case "browse": switchPage(false); break;
    case "reset": $("filters").reset(); render(); break;
    case "about": dataInfo(); break;
    case "details": details(byId.get(id)); break;
    case "close": modal.close(); break;
    case "save":
      if (saved.has(id)) saved.delete(id); else saved.add(id);
      try { localStorage.setItem(storageKey, JSON.stringify([...saved])); }
      catch { notify("Saved changes will last for this tab only."); }
      if (onlySaved) render();
      else {
        b.setAttribute("aria-pressed", saved.has(id));
        $("saveCount").textContent = saved.size ? ` (${saved.size})` : "";
      }
      break;
    case "compare": comparison(); break;
    case "add":
    case "remove":
      if (selected.has(id)) selected.delete(id);
      else if (selected.size === limit) {
        if (modal.open) modal.close();
        notify("Remove a space to compare another. The limit is three.");
        break;
      } else selected.add(id);
      refreshComparison();
      if (modal.open && modal.className === "comparison") comparison();
      else if (modal.open) modal.close();
      break;
    case "clear-all":
      selected.clear();
      refreshComparison();
      modal.close();
      break;
  }
});
modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
$("explore").onclick = () => switchPage(false);
$("saved").onclick = () => switchPage(true);
$("compare").onclick = comparison;
$("filters").oninput = render;
$("filters").onsubmit = e => {
  e.preventDefault();
  render();
  $("query").blur();
  $("filters").scrollIntoView({ block: "start" });
};
$("sort").onchange = render;
for (const mode of ["grid", "list"]) {
  $(mode).onclick = () => {
    cards.classList.toggle("list", mode === "list");
    $("list").setAttribute("aria-pressed", mode === "list");
    $("grid").setAttribute("aria-pressed", mode === "grid");
  };
}
render();
