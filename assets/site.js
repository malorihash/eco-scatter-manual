// Eco Scatter docs: shared page behaviour (nav, toc, tabs, clips, compare, lightbox, copy)
const PAGES = [
  ["Start", [
    ["index.html", "Home", ""],
    ["installation.html", "Installation", "1"],
    ["getting-started.html", "Getting started", "2"],
  ]],
  ["Build a scatter", [
    ["creating-systems.html", "Creating systems", "3"],
    ["distribute.html", "Distribute", "4"],
    ["transform.html", "Transform", "5"],
    ["filters.html", "Filters", "6"],
    ["ecosystem.html", "Ecosystem", "7"],
    ["look.html", "Look", "8"],
  ]],
  ["Nature", [
    ["wind.html", "Wind", "9"],
    ["environment-weather.html", "Environment & Weather", "10"],
    ["biomes.html", "Biomes", "11"],
  ]],
  ["By hand", [
    ["manual-physics.html", "Manual & Physics Mode", "12"],
  ]],
  ["The scene", [
    ["optimize.html", "Optimize & Freeze", "13"],
    ["export-extras.html", "Export & Extras", "14"],
    ["preferences.html", "Preferences & help", "15"],
  ]],
];
const FLAT = PAGES.flatMap(g => g[1]);
const here = (location.pathname.split("/").pop() || "index.html");

function buildNav() {
  const nav = document.querySelector(".sitenav");
  if (!nav) return;
  let h = "";
  for (const [group, items] of PAGES) {
    h += `<h5>${group}</h5>`;
    for (const [href, title, ix] of items) {
      const on = href === here;
      h += `<a href="${href}" class="${on ? "on" : ""}"><span class="ix">${ix}</span>${title}</a>`;
      if (on) h += `<div class="sub" id="subnav"></div>`;
    }
  }
  nav.innerHTML = h;
}

function buildToc() {
  const secs = [...document.querySelectorAll("main.doc section[id]")].map(s => s.querySelector("h2")).filter(Boolean);
  const toc = document.querySelector(".toc");
  const sub = document.getElementById("subnav");
  const links = secs.map(h2 => `<a href="#${h2.closest("section").id}">${h2.textContent}</a>`).join("");
  if (toc) toc.innerHTML = secs.length ? `<h5>On this page</h5>${links}` : "";
  if (sub) sub.innerHTML = links;
  const all = [...document.querySelectorAll(".toc a, #subnav a")];
  const onScroll = () => {
    let cur = null;
    for (const h2 of secs) if (h2.getBoundingClientRect().top < innerHeight * 0.3) cur = h2.closest("section").id;
    all.forEach(a => a.classList.toggle("cur", a.getAttribute("href") === "#" + cur));
  };
  addEventListener("scroll", onScroll, {passive: true}); onScroll();
}

function buildPager() {
  const p = document.querySelector(".pager");
  if (!p) return;
  const i = FLAT.findIndex(x => x[0] === here);
  const prev = FLAT[i - 1], next = FLAT[i + 1];
  p.innerHTML = (prev ? `<a href="${prev[0]}"><small>Previous</small><b>${prev[1]}</b></a>` : "<span></span>") +
                (next ? `<a class="next" href="${next[0]}"><small>Next</small><b>${next[1]}</b></a>` : "<span></span>");
}

function tabs() {
  document.querySelectorAll("[data-tabs]").forEach(t => {
    const btns = t.querySelectorAll("[role=tab]");
    btns.forEach(b => b.addEventListener("click", () => {
      btns.forEach(x => { x.setAttribute("aria-selected", x === b); document.getElementById(x.getAttribute("aria-controls")).hidden = x !== b; });
    }));
  });
}

function copyButtons() {
  document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", async () => {
    const txt = b.parentElement.querySelector("pre").innerText;
    try { await navigator.clipboard.writeText(txt); b.textContent = "Copied"; b.classList.add("ok"); }
    catch (e) { b.textContent = "Select & copy"; }
    setTimeout(() => { b.textContent = "Copy"; b.classList.remove("ok"); }, 1600);
  }));
}

function clips() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target; if (v.dataset.user === "paused") return;
    e.isIntersecting ? v.play().catch(() => {}) : v.pause();
  }), {threshold: .25});
  document.querySelectorAll(".media video").forEach(v => {
    v.muted = true; io.observe(v);
    const b = document.createElement("button"); b.className = "pp"; b.title = "Pause / play";
    const ico = () => b.innerHTML = v.paused ? '<svg viewBox="0 0 10 10"><path d="M2 1 L9 5 L2 9 Z"/></svg>' : '<svg viewBox="0 0 10 10"><path d="M2 1 H4 V9 H2 Z M6 1 H8 V9 H6 Z"/></svg>';
    v.addEventListener("play", ico); v.addEventListener("pause", ico); ico();
    b.addEventListener("click", e => { e.stopPropagation(); if (v.paused) { v.dataset.user = ""; v.play(); } else { v.dataset.user = "paused"; v.pause(); } });
    v.parentElement.appendChild(b);
  });
}

function compares() {
  document.querySelectorAll(".compare").forEach(c => {
    const after = c.querySelector(".after"), bar = c.querySelector(".bar"), knob = c.querySelector(".knob");
    const set = x => {
      const r = c.getBoundingClientRect(); const p = Math.min(100, Math.max(0, (x - r.left) / r.width * 100));
      after.style.clipPath = `inset(0 0 0 ${p}%)`; bar.style.left = knob.style.left = p + "%";
    };
    let drag = false;
    c.addEventListener("pointerdown", e => { drag = true; c.setPointerCapture(e.pointerId); set(e.clientX); });
    c.addEventListener("pointermove", e => drag && set(e.clientX));
    c.addEventListener("pointerup", () => drag = false);
  });
}

function lightbox() {
  let lb = document.getElementById("lb");
  if (!lb) { lb = document.createElement("div"); lb.className = "lb"; lb.id = "lb"; lb.innerHTML = '<span class="x">Esc or click to close</span>'; document.body.appendChild(lb); }
  document.querySelectorAll(".media").forEach(m => m.addEventListener("click", () => {
    const src = m.querySelector("img,video"); if (!src) return;
    const el = src.cloneNode(true); el.removeAttribute("loading");
    if (el.tagName === "VIDEO") { el.muted = true; el.controls = true; el.autoplay = true; }
    lb.querySelectorAll("img,video").forEach(x => x.remove()); lb.appendChild(el); lb.classList.add("on");
  }));
  const close = () => { lb.classList.remove("on"); lb.querySelectorAll("img,video").forEach(x => x.remove()); };
  lb.addEventListener("click", close); addEventListener("keydown", e => e.key === "Escape" && close());
}

function menu() {
  const b = document.querySelector(".menu-btn");
  if (b) b.addEventListener("click", () => document.body.classList.toggle("nav-open"));
}

buildNav(); buildToc(); buildPager(); tabs(); copyButtons(); clips(); compares(); lightbox(); menu();
