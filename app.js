// app.js
const request = []; 

// ---------- Show products ----------
function showGrid(id, list) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = list.length
    ? list.map(productCard).join("")
    : "<p>No items found.</p>";
}

function setupFilters() {
  const box = document.getElementById("category-filters");
  if (!box) return;
  const cats = ["All", ...CATEGORIES];
  box.innerHTML = cats
    .map((c, i) => `<button type="button" class="filter-btn${i === 0 ? " active" : ""}" data-cat="${c}">${c}</button>`)
    .join("");
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    box.querySelectorAll(".filter-btn").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    const cat = b.dataset.cat;
    showGrid("product-grid", cat === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat));
  });
}

// ---------- Photo viewer ----------
let viewer, viewPics = [], viewIndex = 0;

function buildViewer() {
  viewer = document.createElement("div");
  viewer.className = "viewer";
  viewer.hidden = true;
  viewer.innerHTML = `
    <div class="viewer-box" role="dialog" aria-modal="true">
      <button type="button" class="viewer-close" aria-label="Close">&times;</button>
      <button type="button" class="viewer-prev" aria-label="Previous photo">&#8249;</button>
      <img class="viewer-img" alt="">
      <button type="button" class="viewer-next" aria-label="Next photo">&#8250;</button>
      <p class="viewer-title"></p>
    </div>`;
  document.body.appendChild(viewer);
  viewer.addEventListener("click", (e) => {
    if (e.target === viewer || e.target.closest(".viewer-close")) viewer.hidden = true;
    if (e.target.closest(".viewer-prev")) moveViewer(-1);
    if (e.target.closest(".viewer-next")) moveViewer(1);
  });
  document.addEventListener("keydown", (e) => {
    if (viewer.hidden) return;
    if (e.key === "Escape") viewer.hidden = true;
    if (e.key === "ArrowLeft") moveViewer(-1);
    if (e.key === "ArrowRight") moveViewer(1);
  });
}

function moveViewer(step) {
  if (!viewPics.length) return;
  viewIndex = (viewIndex + step + viewPics.length) % viewPics.length;
  viewer.querySelector(".viewer-img").src = viewPics[viewIndex];
}

function openViewer(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p || !pictures(p).length) return;
  viewPics = pictures(p);
  viewIndex = 0;
  const img = viewer.querySelector(".viewer-img");
  img.src = viewPics[0];
  img.alt = p.name;
  viewer.querySelector(".viewer-title").textContent = p.name;
  const many = viewPics.length > 1;
  viewer.querySelector(".viewer-prev").hidden = !many;
  viewer.querySelector(".viewer-next").hidden = !many;
  viewer.hidden = false;
}

// ---------- Request list (sent on WhatsApp) ----------
let bar;

function buildBar() {
  bar = document.createElement("div");
  bar.className = "request-bar";
  bar.hidden = true;
  bar.innerHTML = `
    <span class="request-text"></span>
    <button type="button" class="btn" data-send>Send on WhatsApp</button>
    <button type="button" class="link-btn" data-clear>Clear</button>`;
  document.body.appendChild(bar);
  bar.addEventListener("click", (e) => {
    if (e.target.closest("[data-send]")) sendRequest();
    if (e.target.closest("[data-clear]")) { request.length = 0; updateBar(); }
  });
}

function addToRequest(id) {
  const line = request.find((r) => r.id === id);
  if (line) line.qty++;
  else request.push({ id, qty: 1 });
  updateBar();
}

function updateBar() {
  const count = request.reduce((n, r) => n + r.qty, 0);
  const total = request.reduce((s, r) => s + r.qty * PRODUCTS.find((p) => p.id === r.id).price, 0);
  bar.hidden = count === 0;
  bar.querySelector(".request-text").textContent =
    `${count} item${count === 1 ? "" : "s"} - ${formatPrice(total)}`;
}

function sendRequest() {
  if (!request.length) return;
  const lines = request.map((r) => {
    const p = PRODUCTS.find((x) => x.id === r.id);
    return `- ${r.qty} x ${p.name} (${formatPrice(p.price)})`;
  });
  const total = request.reduce((s, r) => s + r.qty * PRODUCTS.find((p) => p.id === r.id).price, 0);
  const msg = `Hello Selina, I would like to order:\n${lines.join("\n")}\nTotal: ${formatPrice(total)}`;
  window.open(`https://wa.me/${SELINA_WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}

// ---------- Minimal styles so it works even without extra CSS ----------
function addStyles() {
  const s = document.createElement("style");
  s.textContent = `
    .viewer{position:fixed;inset:0;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;z-index:1000}
    .viewer[hidden],.request-bar[hidden]{display:none}
    .viewer-box{position:relative;max-width:92vw;max-height:92vh;text-align:center;color:#fff}
    .viewer-img{max-width:92vw;max-height:80vh;display:block;margin:0 auto}
    .viewer-close,.viewer-prev,.viewer-next{position:absolute;background:rgba(0,0,0,.5);color:#fff;border:0;font-size:2rem;line-height:1;padding:.3rem .8rem;cursor:pointer}
    .viewer-close{top:0;right:0}
    .viewer-prev{left:0;top:45%}
    .viewer-next{right:0;top:45%}
    .request-bar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:1rem;align-items:center;justify-content:center;padding:.8rem;background:#222;color:#fff;z-index:900}
    .media-btn{border:0;padding:0;background:none;cursor:pointer;position:relative;width:100%}
    .media-btn img{width:100%;display:block}
    .photo-count{position:absolute;right:.5rem;bottom:.5rem;background:rgba(0,0,0,.6);color:#fff;padding:.1rem .5rem;font-size:.8rem}
    .placeholder{aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;font-size:3rem;color:#fff;background:hsl(var(--h,0),45%,45%)}
  `;
  document.head.appendChild(s);
}

// ---------- Start ----------
document.addEventListener("DOMContentLoaded", () => {
  addStyles();
  buildViewer();
  buildBar();

  showGrid("featured-grid", PRODUCTS.filter((p) => p.featured));
  showGrid("product-grid", PRODUCTS);
  setupFilters();

  document.addEventListener("click", (e) => {
    const view = e.target.closest("[data-view]");
    if (view) openViewer(Number(view.dataset.view));
    const add = e.target.closest("[data-add]");
    if (add) addToRequest(Number(add.dataset.add));
  });
});