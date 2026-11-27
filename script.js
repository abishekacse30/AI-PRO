"use strict";

const books = [
  { id: "quiet-earth", title: "The Quiet Earth", author: "Mara Ellis", category: "Fiction", price: 18.5, cover: ["#e6ddc9", "#f7f0dc", "#bd795b", "#253d4a"], tilt: "-2deg" },
  { id: "invisible-life", title: "The Invisible Life", author: "S. J. Rowan", category: "Fiction", price: 21, cover: ["#d9e4e4", "#284d59", "#e7bb72", "#f6f0dc"], tilt: "2deg" },
  { id: "brief-cosmos", title: "A Brief Cosmos", author: "Dr. Nia Cole", category: "Science", price: 24, cover: ["#e3e7ed", "#253b68", "#e6c45f", "#fff4d6"], tilt: "-1deg" },
  { id: "future-made", title: "The Future, Made", author: "Evan Brooks", category: "Technology", price: 26.5, cover: ["#e1e5d8", "#38634e", "#d4b852", "#f7f1df"], tilt: "1deg" },
  { id: "ordinary-brave", title: "An Ordinary Brave", author: "Leah Morgan", category: "Biography", price: 19.5, cover: ["#eee0d5", "#a65d4c", "#e7bd72", "#fff1df"], tilt: "-2deg" },
  { id: "small-steps", title: "Small Steps, Wide Sky", author: "Ari Bennett", category: "Self Development", price: 17, cover: ["#f1e7c8", "#b88b41", "#4d7568", "#fff8df"], tilt: "2deg" },
  { id: "last-lantern", title: "The Last Lantern", author: "Clara Finch", category: "Mystery", price: 22, cover: ["#dde4e3", "#263e51", "#d3ad54", "#fff3cf"], tilt: "-1deg", isNew: true },
  { id: "blue-hour", title: "Notes from the Blue Hour", author: "Milo Hart", category: "Fiction", price: 20.5, cover: ["#e5e1ed", "#55527a", "#d0a6a0", "#fbf0df"], tilt: "2deg", isNew: true },
  { id: "good-question", title: "A Good Question", author: "Imani Wells", category: "Science", price: 23.5, cover: ["#e5e9d8", "#58735b", "#dfc273", "#f7f4df"], tilt: "-2deg", isNew: true }
];

const CART_STORAGE_KEY = "the-paperback-cart";
const bookIds = new Set(books.map(book => book.id));
const cart = loadCart();
let activeCategory = "All";
let query = "";

const bookGrid = document.querySelector("#book-grid");
const emptyState = document.querySelector("#empty-state");
const resultsCount = document.querySelector("#book-results-count");
const cartItems = document.querySelector("#cart-items");
const money = amount => `$${amount.toFixed(2)}`;

function loadCart() {
  try {
    const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!savedCart) return new Map();

    const entries = JSON.parse(savedCart);
    if (!Array.isArray(entries)) throw new TypeError("Saved cart data is not a list.");

    return new Map(entries.filter(([id, quantity]) =>
      bookIds.has(id) && Number.isSafeInteger(quantity) && quantity > 0
    ));
  } catch (error) {
    document.querySelector("#cart-storage-status").textContent =
      "Your saved cart could not be loaded. You can still add books to your bag.";
    console.error("Could not load the saved cart.", error);
    return new Map();
  }
}

function saveCart() {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([...cart]));
    document.querySelector("#cart-storage-status").textContent = "";
  } catch (error) {
    document.querySelector("#cart-storage-status").textContent =
      "Your cart could not be saved in this browser.";
    console.error("Could not save the cart.", error);
  }
}

function renderBooks() {
  const filtered = books.filter(book =>
    book.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()) &&
    (activeCategory === "All" || book.category === activeCategory)
  );
  bookGrid.innerHTML = filtered.map(book => `
    <article class="book-card">
      <div class="book-art" style="--cover-bg:${book.cover[0]};--cover:${book.cover[1]};--cover-accent:${book.cover[2]};--cover-text:${book.cover[3]};--cover-tilt:${book.tilt}" role="img" aria-label="Original illustrated cover for ${book.title}">
        ${book.isNew ? '<span class="new-badge">Just added</span>' : ""}
        <span class="cover-spine" aria-hidden="true"></span><span class="cover-orb" aria-hidden="true"></span>
        <span class="cover-title" aria-hidden="true">${book.title}</span><span class="cover-author" aria-hidden="true">${book.author}</span>
      </div>
      <div class="book-meta">
        <span class="book-category">${book.category}</span>
        <h3>${book.title}</h3>
        <p class="book-author-line">by ${book.author}</p>
        <div class="book-buy-row"><span class="book-price">${money(book.price)}</span>
          <button class="add-button" type="button" data-add="${book.id}" aria-label="Add ${book.title} to cart">+</button>
        </div>
      </div>
    </article>`).join("");
  emptyState.hidden = filtered.length !== 0;
  bookGrid.hidden = filtered.length === 0;
  resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? "thoughtfully picked book" : "thoughtfully picked books"}`;
}

function renderCart(persist = true) {
  if (persist) saveCart();
  const lines = [...cart.entries()];
  const count = lines.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = lines.reduce((sum, [id, quantity]) => sum + books.find(book => book.id === id).price * quantity, 0);
  document.querySelectorAll(".nav-cart-count").forEach(counter => {
    counter.textContent = String(count);
    counter.setAttribute("aria-label", `${count} ${count === 1 ? "item" : "items"} in cart`);
  });
  document.querySelector("#summary-count").textContent = `(${count})`;
  document.querySelector("#summary-subtotal").textContent = money(total);
  document.querySelector("#summary-total").textContent = money(total);
  document.querySelector(".checkout-button").disabled = count === 0;

  if (!lines.length) {
    cartItems.innerHTML = '<div class="cart-empty"><span aria-hidden="true">⌑</span><h3>Your bag is taking a breather.</h3><p>Find a story that feels like yours.</p><a class="text-link" href="#books">Explore the books <span aria-hidden="true">→</span></a></div>';
    return;
  }
  cartItems.innerHTML = lines.map(([id, quantity]) => {
    const book = books.find(item => item.id === id);
    return `<article class="cart-row">
      <div class="cart-thumb" style="--thumb-bg:${book.cover[1]};--thumb-text:${book.cover[3]}" aria-hidden="true">${book.title}</div>
      <div><p class="cart-book-title">${book.title}</p><p class="cart-book-author">${money(book.price)} each</p></div>
      <div class="quantity-control" aria-label="Quantity for ${book.title}">
        <button type="button" data-quantity="${id}" data-change="-1" aria-label="Decrease ${book.title} quantity">−</button>
        <span class="quantity-value">${quantity}</span>
        <button type="button" data-quantity="${id}" data-change="1" aria-label="Increase ${book.title} quantity">+</button>
      </div>
      <span class="cart-row-total">${money(book.price * quantity)}</span>
      <button class="remove-item" type="button" data-remove="${id}" aria-label="Remove ${book.title} from cart">Remove</button>
    </article>`;
  }).join("");
}

document.querySelector("#book-search").addEventListener("input", event => {
  query = event.target.value;
  renderBooks();
});

document.querySelector("#categories").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter-chip").forEach(chip => {
    const selected = chip === button;
    chip.classList.toggle("is-active", selected);
    chip.setAttribute("aria-pressed", String(selected));
  });
  renderBooks();
});

bookGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = button.dataset.add;
  cart.set(id, (cart.get(id) || 0) + 1);
  document.querySelector("#checkout-status").textContent = "";
  renderCart();
  button.setAttribute("aria-label", `${books.find(book => book.id === id).title} added; add another`);
  window.setTimeout(() => {
    if (button.isConnected) button.setAttribute("aria-label", `Add ${books.find(book => book.id === id).title} to cart`);
  }, 1200);
});

cartItems.addEventListener("click", event => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) {
    const id = quantityButton.dataset.quantity;
    const quantity = (cart.get(id) || 1) + Number(quantityButton.dataset.change);
    if (quantity <= 0) cart.delete(id);
    else cart.set(id, quantity);
    document.querySelector("#checkout-status").textContent = "";
    renderCart();
  } else if (removeButton) {
    cart.delete(removeButton.dataset.remove);
    document.querySelector("#checkout-status").textContent = "";
    renderCart();
  }
});

document.querySelector(".checkout-button").addEventListener("click", () => {
  if (cart.size) {
    document.querySelector("#checkout-status").textContent =
      "Demo checkout: your order is ready. No payment has been processed.";
  }
});

document.querySelector("#contact-form").addEventListener("submit", event => {
  event.preventDefault();
  const status = document.querySelector("#form-status");
  status.classList.remove("is-error");
  if (!event.currentTarget.reportValidity()) return;
  status.textContent = "Thanks for your note! This demo form does not send messages.";
  event.currentTarget.reset();
});

document.querySelector(".menu-toggle").addEventListener("click", event => {
  const button = event.currentTarget;
  const nav = document.querySelector("#primary-nav");
  const open = button.getAttribute("aria-expanded") !== "true";
  button.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("is-open", open);
});

document.querySelectorAll("#primary-nav a").forEach(link => link.addEventListener("click", () => {
  document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
  document.querySelector("#primary-nav").classList.remove("is-open");
}));

document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.querySelector("#book-search").focus();
  }
});

document.querySelector("#year").textContent = String(new Date().getFullYear());
renderBooks();
renderCart(false);
