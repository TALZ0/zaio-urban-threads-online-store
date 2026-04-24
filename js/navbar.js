import { auth } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const THEME_STORAGE_KEY = "theme";

function applyTheme(theme) {
  document.body.classList.toggle("light-mode", theme === "light");
}

function getInitialTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    return savedTheme;
  }
  return "dark";
}

function updateThemeToggleLabel(themeToggleEl, theme) {
  themeToggleEl.textContent = theme === "light" ? "Dark Mode" : "Light Mode";
  themeToggleEl.setAttribute(
    "aria-label",
    theme === "light" ? "Switch to dark mode" : "Switch to light mode"
  );
}

const initialTheme = getInitialTheme();
applyTheme(initialTheme);

document.getElementById("navbar").innerHTML = `
  <nav class="navbar">
    <a href="index.html" class="nav-logo">Urban Threads</a>
    <div class="nav-links">
      <button type="button" id="theme-toggle" class="theme-toggle">Light Mode</button>
      <a href="index.html">Home</a>
      <a href="shop.html">Shop</a>
      <a href="cart.html" id="cart-link">Cart</a>
      <span id="user-email"></span>
      <a href="login.html" id="login-btn">Login</a>
      <a href="#" id="logout-btn" style="display:none" aria-label="Logout of your account">Logout</a>
    </div>
  </nav>
`;

const themeToggle = document.getElementById("theme-toggle");
updateThemeToggleLabel(themeToggle, initialTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("light-mode") ? "dark" : "light";
  applyTheme(nextTheme);
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  updateThemeToggleLabel(themeToggle, nextTheme);
});

// Show/hide login or logout based on auth state
onAuthStateChanged(auth, (user) => {
  const loginBtn = document.getElementById("login-btn");
  const logoutBtn = document.getElementById("logout-btn");
  const userEmail = document.getElementById("user-email");

  if (user) {
    loginBtn.style.display = "none";
    logoutBtn.style.display = "inline";
    userEmail.textContent = user.email;
  } else {
    loginBtn.style.display = "inline";
    logoutBtn.style.display = "none";
    userEmail.textContent = "";
  }
});

// Logout handler — was missing before!
document.getElementById("logout-btn").addEventListener("click", async (e) => {
  e.preventDefault();
  await signOut(auth);
  window.location.href = "./index.html";
});
