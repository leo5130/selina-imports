const CART_KEY = "selina-collection-cart";


const OPEN_CART_ON_ADD = true;

const Cart = {
  items() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch (e) { return {}; } },
  save(items) { try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) {} renderCart(); },
  add(id) { const i = this.items(); i[id] = (i[id] || 0) + 1; this.save(i); },
  setQty(id, qty) { const i = this.items(); if (qty <= 0) delete i[id]; else i[id] = qty; this.save(i); },
  count() { return Object.values(this.items()).reduce((a, b) => a + b, 0); },
  entries() {
    return Object.entries(this.items())
      .map(([id, qty]) => ({ product: PRODUCTS.find(p => p.id === Number(id)), qty }))
      .filter(e => e.product);
  }
};

function buildUI() {
  document.body.insertAdjacentHTML("beforeend", `
  <div class="overlay" data-cart-close></div>
  <aside class="cart" id="cart" aria-hidden="true" aria-label="My request">
    <div class="cart-head"><h2>My request</h2>
      <button class="icon-btn" data-cart-close aria-label="Close"></button></div>
    <ul class="cart-items" id="cart-items"></ul>
    <div class="cart-foot">
      <div class="cart-total"><span>Estimated total</span><strong id="cart-total">GH₵0.00</strong></div>
      <form id="order-form" novalidate>
        <label>Full name<input id="o-name" autocomplete="name" placeholder="Your name"></label>
        <label>Phone / WhatsApp<input id="o-phone" type="tel" autocomplete="tel" placeholder="e.g. 024 000 0000"></label>
        <label>Delivery address<textarea id="o-addr" rows="2" placeholder="Town, area, landmark"></textarea></label>
        <label>Amount needed (GH₵)<input id="o-amount" type="number" min="1" step="any" placeholder="Amount you want to spend"></label>
        <p class="err" id="o-err" role="alert"></p>
        <button class="btn btn-block" type="submit">Send request to Selina</button>
      </form>
    </div>
  </aside>
  <div class="modal" id="viewer" aria-hidden="true">
    <div class="modal-box" role="dialog" aria-label="Photos">
      <button class="modal-close" data-close-viewer aria-label="Close">✕</button>
      <div class="modal-main" id="v-main"></div>
      <button class="nav-btn prev" id="v-prev" aria-label="Previous">‹</button>
      <button class="nav-btn next" id="v-next" aria-label="Next">›</button>
      <span class="viewer-counter" id="v-count"></span>
      <div class="thumbs" id="v-thumbs"></div>
      <div class="viewer-info" id="v-info"></div>
    </div>
  </div>`);
}

function renderCart() {
  document.querySelectorAll("[data-cart-count]").forEach(el => (el.textContent = Cart.count()));
  const list = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!list) return;
  const entries = Cart.entries();
  if (!entries.length) {
    list.innerHTML = `<p class="cart-empty">Nothing here yet. Tap “Add to request” on any item.</p>`;
    totalEl.textContent = formatPrice(0);
    return;
  }
  list.innerHTML = entries.map(({ product: p, qty }) => `
    <li class="cart-item">
      <div class="cart-thumb">${pictures(p).length
        ? `<img src="${pictures(p)[0]}" alt="" data-h="${p.hue}" data-l="${p.name.charAt(0)}" onerror="imgFallback(this)">`
        : `<div class="placeholder" style="--h:${p.hue}">${p.name.charAt(0)}</div>`}</div>
      <div class="cart-info"><strong>${p.name}</strong><span>${formatPrice(p.price)}</span></div>
      <div class="qty">
        <button aria-label="Decrease" data-qty="${p.id}" data-delta="-1">−</button>
        <span>${qty}</span>
        <button aria-label="Increase" data-qty="${p.id}" data-delta="1">+</button>
      </div>
    </li>`).join("");
  totalEl.textContent = formatPrice(entries.reduce((s, e) => s + e.product.price * e.qty, 0));
}

function toast(message) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 1800);
}

function openCart(open) {
  document.body.classList.toggle("cart-open", open);
  document.getElementById("cart").setAttribute("aria-hidden", String(!open));
}

// ----- Photo viewer -----
let viewing = null, viewIndex = 0;

function renderViewer() {
  const p = viewing, pics = pictures(p), letter = p.name.charAt(0);
  const many = pics.length > 1;
  document.getElementById("v-main").innerHTML = pics.length
    ? `<img src="${pics[viewIndex]}" alt="${p.name}" data-h="${p.hue}" data-l="${letter}" onerror="imgFallback(this)">`
    : `<div class="placeholder" style="--h:${p.hue}">${letter}</div>`;
  const counter = document.getElementById("v-count");
  counter.textContent = `${viewIndex + 1} / ${pics.length}`;
  counter.hidden = !many;
  document.getElementById("v-prev").hidden = !many;
  document.getElementById("v-next").hidden = !many;
  const thumbs = document.getElementById("v-thumbs");
  thumbs.hidden = !many;
  thumbs.innerHTML = pics.map((src, i) => `
    <button class="${i === viewIndex ? "on" : ""}" data-thumb="${i}" aria-label="Photo ${i + 1}">
      <img src="${src}" alt="" data-h="${p.hue}" data-l="${letter}" onerror="imgFallback(this)"></button>`).join("");
  document.getElementById("v-info").innerHTML = `
    <p class="card-cat">${p.category}</p><h3>${p.name}</h3><p>${p.description}</p>
    <div class="viewer-foot"><span class="price">${formatPrice(p.price)}</span>
    <button class="btn btn-small" data-add="${p.id}">Add to request</button></div>`;
}

function openViewer(id) {
  viewing = PRODUCTS.find(p => p.id === id);
  if (!viewing) return;
  viewIndex = 0;
  renderViewer();
  document.getElementById("viewer").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeViewer() {
  document.getElementById("viewer").classList.remove("open");
  document.body.style.overflow = "";
  viewing = null;
}

function stepViewer(d) {
  if (!viewing) return;
  const n = pictures(viewing).length;
  if (n < 2) return;
  viewIndex = (viewIndex + d + n) % n;
  renderViewer();
}


document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) {
    const p = PRODUCTS.find(x => x.id === Number(add.dataset.add));
    Cart.add(p.id);
    toast(`${p.name} added to your request`);
    if (viewing) closeViewer();            
    if (OPEN_CART_ON_ADD) openCart(true);  
    return;
  }
  const qtyBtn = e.target.closest("[data-qty]");
  if (qtyBtn) {
    const id = Number(qtyBtn.dataset.qty);
    Cart.setQty(id, (Cart.items()[id] || 0) + Number(qtyBtn.dataset.delta));
    return;
  }
  const view = e.target.closest("[data-view]");
  if (view) { openViewer(Number(view.dataset.view)); return; }
  const thumb = e.target.closest("[data-thumb]");
  if (thumb) { viewIndex = Number(thumb.dataset.thumb); renderViewer(); return; }
  if (e.target.closest("#v-prev")) { stepViewer(-1); return; }
  if (e.target.closest("#v-next")) { stepViewer(1); return; }
  if (e.target.closest("[data-close-viewer]") || e.target.id === "viewer") { closeViewer(); return; }
  if (e.target.closest("[data-cart-open]")) openCart(true);
  if (e.target.closest("[data-cart-close]")) openCart(false);
  if (e.target.closest(".nav-toggle")) document.querySelector(".nav-links").classList.toggle("open");
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeViewer(); openCart(false); }
  if (e.key === "ArrowLeft") stepViewer(-1);
  if (e.key === "ArrowRight") stepViewer(1);
});
window.addEventListener("storage", e => { if (e.key === CART_KEY) renderCart(); });

document.addEventListener("DOMContentLoaded", () => {
  buildUI();
  renderCart();
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  let startX = null;
  const main = document.getElementById("v-main");
  main.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
  main.addEventListener("touchend", e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) stepViewer(dx < 0 ? 1 : -1);
    startX = null;
  });

  document.getElementById("order-form").addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("o-name").value.trim();
    const phone = document.getElementById("o-phone").value.trim();
    const addr = document.getElementById("o-addr").value.trim();
    const amount = document.getElementById("o-amount").value.trim();
    const err = document.getElementById("o-err");
    const entries = Cart.entries();
    if (!entries.length) { err.textContent = "Please add at least one item first."; return; }
    if (!name || !phone || !addr || !amount) { err.textContent = "Please fill in all the boxes."; return; }
    err.textContent = "";
    const items = entries.map(x => `- ${x.product.name} x ${x.qty}`).join("\n");
    const msg = `Hello Selina, I would like to request:\n${items}\n\nAmount needed: GH₵${amount}\nName: ${name}\nPhone: ${phone}\nDelivery address: ${addr}`;
    window.open("https://wa.me/" + SELINA_WHATSAPP + "?text=" + encodeURIComponent(msg), "_blank");
    try { localStorage.removeItem(CART_KEY); } catch (x) {}
    renderCart();
    openCart(false);
    e.target.reset();
    toast("Thanks! Your request is ready to send on WhatsApp.");
  });
});