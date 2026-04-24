import { db } from "./firebase-config.js";
import { auth } from "./firebase-config.js";
import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const productsGrid = document.getElementById("products-grid");
const filterBtns = document.querySelectorAll(".filter-btn");
const productSearchInput = document.getElementById("product-search");

let allProducts = [];
let currentUser = null;
let selectedCategory = "All";
let searchTerm = "";

onAuthStateChanged(auth, (user) => {
  currentUser = user;
});

function getCartStorageKey() {
  return currentUser ? `cart_${currentUser.uid}` : null;
}

function normalizeProduct(product) {
  return {
    ...product,
    name: typeof product.name === "string" ? product.name : "Unnamed Product",
    category: typeof product.category === "string" ? product.category : "Uncategorized",
    imageURL:
      typeof product.imageURL === "string" && product.imageURL.trim() !== ""
        ? product.imageURL
        : "https://via.placeholder.com/600x600?text=No+Image",
    price: Number(product.price) || 0
  };
}

function showProductsError() {
  productsGrid.innerHTML = `<p class="loading-text">Could not load products right now. Please try again later.</p>`;
}

function applyFilters() {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredProducts = allProducts.filter((product) => {
    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;

    const matchesSearch =
      normalizedSearch === "" ||
      product.name.toLowerCase().includes(normalizedSearch) ||
      product.category.toLowerCase().includes(normalizedSearch);

    return matchesCategory && matchesSearch;
  });

  displayProducts(filteredProducts);
}

async function fetchProducts() {
  try {
    const querySnapshot = await getDocs(collection(db, "products"));
    allProducts = [];
    querySnapshot.forEach((doc) => {
      allProducts.push(normalizeProduct({ id: doc.id, ...doc.data() }));
    });

    // Set up filter buttons AFTER products are loaded
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selectedCategory = btn.getAttribute("data-category") || "All";
        applyFilters();
      });
    });

    productSearchInput.addEventListener("input", (event) => {
      searchTerm = event.target.value || "";
      applyFilters();
    });

    // Check for category URL param from index.html
    const params = new URLSearchParams(window.location.search);
    const categoryParam = params.get("category");

    if (categoryParam) {
      selectedCategory = categoryParam;
      filterBtns.forEach((btn) => {
        btn.classList.remove("active");
        if (btn.getAttribute("data-category") === selectedCategory) {
          btn.classList.add("active");
        }
      });
      applyFilters();
    } else {
      applyFilters();
    }
  } catch (error) {
    console.error("Failed to fetch products:", error);
    showProductsError();
  }
}

function displayProducts(products) {
  productsGrid.innerHTML = "";

  if (products.length === 0) {
    productsGrid.innerHTML = `<p class="loading-text">No products found.</p>`;
    return;
  }

  products.forEach((product) => {
    const card = document.createElement("div");
    card.classList.add("product-card");
    card.innerHTML = `
      <img src="${product.imageURL}" alt="${product.name}" />
      <div class="product-info">
        <p class="category">${product.category}</p>
        <h3>${product.name}</h3>
        <p class="price">R${product.price.toFixed(2)}</p>
        <button class="btn add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
      </div>
    `;
    productsGrid.appendChild(card);
  });

  document.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      addToCart(e.target.getAttribute("data-id"));
    });
  });
}

function addToCart(productId) {
  if (!currentUser) {
    alert("Please login to add items to your cart!");
    window.location.href = "./login.html";
    return;
  }

  const product = allProducts.find((p) => p.id === productId);
  if (!product) {
    alert("Product could not be added. Please refresh and try again.");
    return;
  }

  const cartStorageKey = getCartStorageKey();
  if (!cartStorageKey) {
    alert("Please login to add items to your cart!");
    window.location.href = "./login.html";
    return;
  }

  let cart = JSON.parse(localStorage.getItem(cartStorageKey)) || [];

  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  localStorage.setItem(cartStorageKey, JSON.stringify(cart));
  alert(`${product.name} added to cart!`);
}

fetchProducts();