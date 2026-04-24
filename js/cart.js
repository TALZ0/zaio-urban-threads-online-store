import { auth } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const cartItemsEl = document.getElementById("cart-items");
const cartSummaryEl = document.getElementById("cart-summary");
const cartEmptyEl = document.getElementById("cart-empty");
const cartLayoutEl = document.getElementById("cart-layout");
const summarySubtotal = document.getElementById("summary-subtotal");
const summaryTotal = document.getElementById("summary-total");
const checkoutBtn = document.getElementById("checkout-btn");
let currentUserId = null;

// Redirect to login if not logged in
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "./login.html";
  } else {
    currentUserId = user.uid;
    renderCart();
  }
});

function getCartStorageKey() {
  return currentUserId ? `cart_${currentUserId}` : null;
}

function getCart() {
  const cartStorageKey = getCartStorageKey();
  if (!cartStorageKey) return [];
  return JSON.parse(localStorage.getItem(cartStorageKey)) || [];
}

function saveCart(cart) {
  const cartStorageKey = getCartStorageKey();
  if (!cartStorageKey) return;
  localStorage.setItem(cartStorageKey, JSON.stringify(cart));
}

function renderCart() {
  const cart = getCart();

  if (cart.length === 0) {
    cartLayoutEl.style.display = "none";
    cartEmptyEl.style.display = "flex";
    return;
  }

  cartLayoutEl.style.display = "grid";
  cartEmptyEl.style.display = "none";
  cartItemsEl.innerHTML = "";

  cart.forEach((item) => {
    const row = document.createElement("div");
    row.classList.add("cart-item");
    row.innerHTML = `
      <img src="${item.imageURL}" alt="${item.name}" class="cart-item-img" />
      <div class="cart-item-info">
        <p class="cart-item-category">${item.category}</p>
        <h3 class="cart-item-name">${item.name}</h3>
        <p class="cart-item-price">R${item.price.toFixed(2)}</p>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" data-id="${item.id}" data-action="decrease" aria-label="Decrease quantity for ${item.name}">−</button>
        <span class="qty-value">${item.quantity}</span>
        <button class="qty-btn" data-id="${item.id}" data-action="increase" aria-label="Increase quantity for ${item.name}">+</button>
      </div>
      <div class="cart-item-subtotal">R${(item.price * item.quantity).toFixed(2)}</div>
      <button class="remove-btn" data-id="${item.id}" aria-label="Remove ${item.name} from cart">✕</button>
    `;
    cartItemsEl.appendChild(row);
  });

  // Quantity controls
  document.querySelectorAll(".qty-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const action = btn.getAttribute("data-action");
      updateQuantity(id, action);
    });
  });

  // Remove buttons
  document.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      removeItem(id);
    });
  });

  updateSummary(cart);
}

function updateQuantity(productId, action) {
  let cart = getCart();
  const item = cart.find((i) => i.id === productId);
  if (!item) return;

  if (action === "increase") {
    item.quantity += 1;
  } else if (action === "decrease") {
    item.quantity -= 1;
    if (item.quantity <= 0) {
      cart = cart.filter((i) => i.id !== productId);
    }
  }

  saveCart(cart);
  renderCart();
}

function removeItem(productId) {
  let cart = getCart().filter((i) => i.id !== productId);
  saveCart(cart);
  renderCart();
}

function updateSummary(cart) {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  summarySubtotal.textContent = `R${total.toFixed(2)}`;
  summaryTotal.textContent = `R${total.toFixed(2)}`;
}

checkoutBtn.addEventListener("click", () => {
  alert("Checkout coming soon! Your order has been noted.");
});
