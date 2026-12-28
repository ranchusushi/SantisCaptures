// All editable text and photos come from the content/ folder.
const SECTIONS = [
  { id: "game-day", name: "Game Day", subs: { football: "Football", band: "Band", track: "Track", basketball: "Basketball", baseball: "Baseball" } },
  { id: "creative", name: "Creative", subs: { animals: "Animals", plants: "Plants", composition: "Light and composition" } },
  { id: "portraits", name: "Portraits", subs: { graduation: "Graduation", personal: "Personal" } },
];
const $ = (s, el = document) => el.querySelector(s);
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
const path = (p) => (p || "").replace(/^\//, "");
const load = (file, fallback) => fetch(file, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : fallback)).catch(() => fallback);
let email = "santiago.deleon.photography@gmail.com";
let instagram = "https://www.instagram.com/santis_captures/";

load("content/site.json", {}).then((site) => {
  document.querySelectorAll("[data-text]").forEach((el) => { if (site[el.dataset.text]) el.textContent = site[el.dataset.text]; });
  email = site.email || email;
  instagram = site.instagram || instagram;
  document.querySelectorAll("[data-link]").forEach((a) => {
    const isMail = a.dataset.link === "email";
    a.href = isMail ? "mailto:" + email : instagram;
    $("span", a).textContent = isMail ? email : "@" + instagram.replace(/\/+$/, "").split("/").pop();
  });
  const about = $("#about-text");
  if (about) about.replaceChildren(...(site.about || "").split(/\n+/).filter(Boolean).map((t) => make("p", { textContent: t })));
  const portrait = $("#portrait .empty");
  if (portrait && site.portrait) portrait.replaceWith(make("img", { src: path(site.portrait), alt: "Santiago De Leon" }));
});

if ($("#scatter") || $("#galleries")) load("content/photos.json", { photos: [] }).then(({ photos }) => {
  const list = (photos || []).filter((p) => p && p.image);
  if ($("#scatter")) scatter(list);
  if ($("#galleries")) galleries(list);
});

function scatter(list) {
  const picks = [...list.filter((p) => p.featured), ...list.filter((p) => !p.featured)].slice(0, 4);
  ["game day", "creative", "portraits", "your photo"].forEach((label, i) => {
    const p = picks[i];
    const card = make("div", { className: "scrap" }, p ? make("img", { src: path(p.image), alt: "" }) : make("div", { className: "empty", textContent: label }));
    let start;
    card.onpointerdown = (e) => { card.setPointerCapture(e.pointerId); const [x, y] = (card.style.translate || "0px 0px").split(" ").map(parseFloat); start = [e.clientX - x, e.clientY - (y || 0)]; };
    card.onpointermove = (e) => { if (start) card.style.translate = `${e.clientX - start[0]}px ${e.clientY - start[1]}px`; };
    card.onpointerup = card.onpointercancel = () => (start = null);
    $("#scatter").append(card);
  });
}

function galleries(list) {
  const viewer = $("#viewer");
  let shown = [], at = 0;
  const show = (i) => {
    at = (i + shown.length) % shown.length;
    const p = shown[at];
    $("img", viewer).src = path(p.image);
    $("img", viewer).alt = p.caption || "Photo";
    $("p", viewer).textContent = p.caption || "";
  };
  viewer.querySelectorAll("[data-step]").forEach((b) => (b.onclick = () => show(at + Number(b.dataset.step))));
  $("[data-close]", viewer).onclick = () => viewer.close();
  viewer.onkeydown = (e) => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); };

  SECTIONS.forEach((section) => {
    const grid = make("div", { className: "grid" });
    const empty = make("p", { className: "none", textContent: "Photos are coming soon." });
    const filters = make("div", { className: "filters" });
    const draw = (sub) => {
      const items = list.filter((p) => (sub ? p.category === sub : Object.hasOwn(section.subs, p.category)));
      grid.replaceChildren(...items.map((p, i) => {
        const b = make("button", { type: "button", className: "shot" }, make("img", { src: path(p.image), alt: p.caption || section.subs[p.category] + " photo", loading: "lazy" }));
        b.onclick = () => { shown = items; show(i); viewer.showModal(); };
        return b;
      }));
      empty.hidden = items.length > 0;
    };
    [["", "All"], ...Object.entries(section.subs)].forEach(([key, label]) => {
      const b = make("button", { type: "button", textContent: label });
      b.setAttribute("aria-pressed", key === "");
      b.onclick = () => { [...filters.children].forEach((c) => c.setAttribute("aria-pressed", c === b)); draw(key); };
      filters.append(b);
    });
    draw("");
    $("#galleries").append(make("section", { className: "group", id: section.id }, make("h2", { textContent: section.name }), filters, grid, empty));
  });
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

const form = $("#booking");
if (form) {
  const now = new Date();
  $("#date").min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const values = () => {
    let type = form.elements.type.value;
    if (type === "Other") type = $("#other").value.trim();
    const d = $("#date").value;
    const date = d && d >= $("#date").min ? new Date(d + "T12:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "";
    const n = Number($("#count").value);
    return { type, date, count: Number.isInteger(n) && n > 0 ? n : "" };
  };
  const message = () => {
    const v = values();
    return `Hi Santiago! I'd like to book a session.\n\nType of shoot: ${v.type || "___"}\nDesired date: ${v.date || "___"}\nTotal number of photos: ${v.count || "___"}`;
  };
  const update = () => { $("#other").hidden = form.elements.type.value !== "Other"; $("#preview").textContent = message(); $("#status").textContent = ""; };
  form.oninput = update;
  form.onsubmit = (e) => e.preventDefault();
  const complete = () => {
    const v = values();
    const missing = [!v.type && "type of shoot", !v.date && "a date from today onward", !v.count && "number of photos"].filter(Boolean);
    if (missing.length) $("#status").textContent = "Still needed: " + missing.join(", ") + ".";
    return !missing.length;
  };
  $("#send-email").onclick = () => {
    if (!complete()) return;
    location.href = `mailto:${email}?subject=${encodeURIComponent("Booking request: " + values().type)}&body=${encodeURIComponent(message())}`;
    $("#status").textContent = "Your email app should open. If it doesn't, email " + email + ".";
  };
  $("#send-ig").onclick = () => {
    if (!complete()) return;
    const copy = navigator.clipboard ? navigator.clipboard.writeText(message()) : Promise.reject();
    window.open(instagram, "_blank", "noopener");
    copy.then(() => ($("#status").textContent = "Copied. Paste it into your DM."), () => ($("#status").textContent = "Copy didn't work. Select the message above and copy it."));
  };
  update();
}
