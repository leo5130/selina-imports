// ===== YOUR WHATSAPP NUMBER=====
const SELINA_WHATSAPP = "233 504587296 ";

// ===== YOUR ITEMS =====
const PRODUCTS = [
  { 
    id: 1,
    name: "Brown Double-Breasted Suit",
    category: "Suits",
    price: 900,
    hue: 30,
    featured: true,
    description: "Three-piece suit with jacket, waistcoat and trousers.",
    images: ["images/suit-brown.jpeg"], 
},
  { 
    id: 2,
    name: "Black Double-Breasted Suit",
    category: "Suits",
    price: 900,
    hue: 260,
    featured: false,
    description: "Classic black suit with silver-tone buttons.",
    images: ["images/suit.jpeg"], },
  { id: 3,
    name: "Graffiti Print T-Shirt",
    category: "T-Shirts",
    price: 90,
    hue: 10,
    featured: true,
    description: "Oversized cotton tee with a bold street-art print.",
    images: ["images/suit-brown.jpeg"], },
  { id: 4,
    name: "T-Shirt 4 Pack",
    category: "T-Shirt",
    price: 160,
    hue: 40,
    featured: true,
    description: "Black, brown, beige and white cotton tees.",
    images: ["images/T-shirt.jpeg"], },
  { id: 5,
    name: "Crocodile-Pattern Handbags",
    category: "Bags",
    price: 150,
    hue: 5,
    featured: true,
    description: "Handbags with shoulder strap and mini bag charm. Red, white, brown, orange and black.",
    images: ["images/handbags.jpeg"], },
  { id: 6, name: "White and Black Sneakers", category: "Shoes", price: 250, hue: 210, featured: false,
    description: "Comfortable mesh sneakers. Sizes 36 to 44.",
    images: ["images/sneakers.jpeg"] },
  { id: 7, name: "Sun Jewellery Set", category: "Jewellery", price: 80, hue: 330, featured: true,
    description: "Gold-tone ring, necklace, bracelet and earrings with pink stones.",
    images: [] },
  { id: 8, name: "Curly Headband Wig", category: "Hair", price: 220, hue: 270, featured: false,
    description: "Long black curly wig with a built-in headband.",
    images: [] }
];

// ===== HELPERS  =====
const CATEGORIES = [...new Set(PRODUCTS.map(p => p.category))];

function formatPrice(n) { return "GH₵" + n.toFixed(2); }
function pictures(p) { return Array.isArray(p.images) ? p.images : []; }

function imgFallback(img) {
  const div = document.createElement("div");
  div.className = "placeholder";
  div.style.setProperty("--h", img.dataset.h);
  div.textContent = img.dataset.l;
  img.replaceWith(div);
}

function productMedia(p) {
  const pics = pictures(p), letter = p.name.charAt(0);
  if (!pics.length) return `<div class="placeholder" style="--h:${p.hue}" aria-hidden="true">${letter}</div>`;
  return `<button class="media-btn" type="button" data-view="${p.id}" aria-label="View photos of ${p.name}">
    <img src="${pics[0]}" alt="${p.name}" loading="lazy" data-h="${p.hue}" data-l="${letter}" onerror="imgFallback(this)">
    ${pics.length > 1 ? `<span class="photo-count">${pics.length} photos</span>` : ""}</button>`;
}

function productCard(p) {
  const n = pictures(p).length;
  return `
  <article class="card">
    <div class="card-media">${productMedia(p)}</div>
    <div class="card-body">
      <p class="card-cat">${p.category}</p>
      <h3 class="card-title">${p.name}</h3>
      <p class="card-desc">${p.description}</p>
      ${n ? `<button class="link-btn" type="button" data-view="${p.id}">View ${n > 1 ? "all photos" : "photo"}</button>` : ""}
      <div class="card-foot">
        <span class="price">${formatPrice(p.price)}</span>
        <button class="btn btn-small" type="button" data-add="${p.id}">Add to request</button>
      </div>
    </div>
  </article>`;
}