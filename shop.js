// Product list: [name, category, price in dollars, icon]
const PRODUCTS = [
  ["Broccoli", "Vegetables", 3.5, "🥦"], ["Carrots 1 kg", "Vegetables", 2.4, "🥕"],
  ["Tomatoes 500 g", "Vegetables", 4, "🍅"], ["Potatoes 2 kg", "Vegetables", 6, "🥔"],
  ["Bananas 1 kg", "Fruit", 4.5, "🍌"], ["Apples 1 kg", "Fruit", 5.5, "🍎"],
  ["Sourdough loaf", "Bakery", 7, "🍞"], ["Croissants, 4 pack", "Bakery", 6.5, "🥐"],
  ["Milk 2 L", "Dairy", 3.6, "🥛"], ["Eggs, dozen", "Dairy", 6.8, "🥚"],
  ["Cheddar 500 g", "Dairy", 8, "🧀"], ["Rice 1 kg", "Pantry", 3.8, "🍚"]
];
const money = (value) => `$${value.toFixed(2)}`;
const byId = (id) => document.getElementById(id);

// The cart holds only product names and quantities, never personal details
let cart = {};
try { cart = JSON.parse(localStorage.getItem("cart")) || {}; } catch { cart = {}; }

function change(name, amount) {
  cart[name] = (cart[name] || 0) + amount;
  if (cart[name] <= 0) delete cart[name];
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch { /* storage blocked */ }
  render();
}

function button(text, label, action) {
  const element = document.createElement("button");
  element.type = "button";
  element.className = "button";
  element.textContent = text;
  element.setAttribute("aria-label", label);
  element.addEventListener("click", action);
  return element;
}

// Photo file name for a product, for example "Milk 2 L" uses milk.jpg
const slug = (name) => name.split(/[ ,]/)[0].toLowerCase();

// Use a real photo from images/photos when it exists, otherwise keep the fallback
function usePhoto(image) {
  const photo = new Image();
  photo.onload = () => { image.src = photo.src; };
  photo.src = `images/photos/${image.dataset.photo}.jpg`;
}

function productCard([name, , price, icon]) {
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = `<div class="icon"><span aria-hidden="true">${icon}</span></div><h3>${name}</h3><p class="price">${money(price)}</p>`;
  const photo = new Image();
  photo.alt = name;
  photo.onload = () => card.querySelector(".icon").replaceChildren(photo);
  photo.src = `images/photos/${slug(name)}.jpg`;
  // Shows "Add to cart" first, then a minus / quantity / plus control
  const controls = document.createElement("div");
  controls.className = "quantity";
  const draw = (focus) => {
    const add = button("Add to cart", `Add ${name} to cart`, () => update(1, 2));
    if (!cart[name]) {
      controls.replaceChildren(add);
    } else {
      const amount = document.createElement("span");
      amount.textContent = cart[name];
      amount.setAttribute("aria-label", `${cart[name]} in cart`);
      controls.replaceChildren(
        button("−", `Remove one ${name}`, () => update(-1, 0)),
        amount,
        button("+", `Add one ${name}`, () => update(1, 2)));
    }
    // Keep keyboard focus on the control that was just used
    if (focus !== undefined) (controls.children[focus] || controls.firstChild).focus();
  };
  const update = (step, focus) => {
    change(name, step);
    draw(focus);
  };
  draw();
  card.append(controls);
  return card;
}

function showProducts() {
  const term = byId("search").value.trim().toLowerCase();
  const category = byId("category").value;
  const matches = PRODUCTS.filter(([name, group]) =>
    name.toLowerCase().includes(term) && (!category || group === category));
  byId("products").replaceChildren(...matches.map(productCard));
  byId("found").textContent = `${matches.length} products shown`;
}

function totals() {
  const subtotal = PRODUCTS.reduce((sum, [name, , price]) => sum + price * (cart[name] || 0), 0);
  const delivery = subtotal === 0 || subtotal >= 60 ? 0 : 7;
  return { subtotal, delivery, total: subtotal + delivery };
}

function render() {
  byId("count").textContent = Object.values(cart).reduce((a, b) => a + b, 0);
  if (!byId("lines")) return;
  byId("lines").replaceChildren(...Object.entries(cart).map(([name, quantity]) => {
    const line = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = `${name} × ${quantity}`;
    line.append(text,
      button("−", `Remove one ${name}`, () => change(name, -1)),
      button("+", `Add one ${name}`, () => change(name, 1)));
    return line;
  }));
  const { subtotal, delivery, total } = totals();
  byId("totals").textContent = subtotal
    ? `Subtotal ${money(subtotal)}, delivery ${money(delivery)}, total ${money(total)}`
    : "Your cart is empty.";
}

document.querySelectorAll("img[data-photo]").forEach(usePhoto);
if (byId("popular")) {
  byId("popular").append(...[0, 4, 6, 8].map((i) => productCard(PRODUCTS[i])));
}

if (byId("products")) {
  byId("search").value = new URLSearchParams(location.search).get("q") || "";
  byId("category").value = location.hash.slice(1);
  byId("search").addEventListener("input", showProducts);
  byId("category").addEventListener("change", showProducts);
  showProducts();
}

const checkout = byId("checkout");
if (checkout) {
  // Card fields are required only when paying by card
  checkout.addEventListener("change", () => {
    const useCard = checkout.elements.pay.value === "Card";
    byId("card").hidden = !useCard;
    byId("card").querySelectorAll("input").forEach((input) => { input.disabled = !useCard; });
  });
  checkout.addEventListener("submit", (event) => {
    event.preventDefault();
    const { total } = totals();
    if (!total) {
      byId("result").textContent = "Add something to your cart first.";
      return;
    }
    const method = checkout.elements.pay.value;
    const number = `BB-${Date.now().toString().slice(-6)}`;
    byId("result").textContent = `Demo order ${number} confirmed: ${money(total)} by ${method}. Nothing was charged.`;
    Object.keys(cart).forEach((name) => delete cart[name]);
    try { localStorage.removeItem("cart"); } catch { /* storage blocked */ }
    checkout.reset();
    byId("card").hidden = false;
    byId("card").querySelectorAll("input").forEach((input) => { input.disabled = false; });
    render();
  });
}
render();
