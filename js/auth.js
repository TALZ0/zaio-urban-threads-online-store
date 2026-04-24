import { auth } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// Elements
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("login-submit");
const googleBtn = document.getElementById("google-signin");
const authError = document.getElementById("auth-error");
const authTitle = document.getElementById("auth-title");
const switchAuth = document.getElementById("switch-auth");
const authSwitchText = document.querySelector(".auth-switch");

let isLogin = true;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getFriendlyAuthMessage(errorCode) {
  const messageMap = {
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/user-not-found": "No account found for this email.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/email-already-in-use": "An account with this email already exists.",
    "auth/weak-password": "Password is too weak. Use at least 6 characters.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/network-request-failed": "Network error. Check your connection and try again.",
    "auth/too-many-requests": "Too many attempts. Please wait and try again."
  };

  return messageMap[errorCode] || "Something went wrong. Please try again.";
}

// Toggle between Login and Sign Up
switchAuth.addEventListener("click", () => {
  isLogin = !isLogin;
  authTitle.textContent = isLogin ? "Login" : "Sign Up";
  loginBtn.textContent = isLogin ? "Login" : "Sign Up";
  switchAuth.textContent = isLogin ? "Sign Up" : "Login";
  authSwitchText.firstChild.textContent = isLogin
    ? "Don't have an account? "
    : "Already have an account? ";
  passwordInput.autocomplete = isLogin ? "current-password" : "new-password";
  authError.textContent = "";
});

// Email/Password Login or Signup
loginBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  authError.textContent = "";

  if (!email || !password) {
    authError.textContent = "Please enter both email and password.";
    return;
  }

  if (!isValidEmail(email)) {
    authError.textContent = "Please enter a valid email address.";
    return;
  }

  if (!isLogin && password.length < 6) {
    authError.textContent = "Password must be at least 6 characters.";
    return;
  }

  try {
    if (isLogin) {
      await signInWithEmailAndPassword(auth, email, password);
    } else {
      await createUserWithEmailAndPassword(auth, email, password);
    }
    window.location.href = "./index.html";
  } catch (error) {
    authError.textContent = getFriendlyAuthMessage(error.code);
  }
});

// Google Sign In
const provider = new GoogleAuthProvider();
googleBtn.addEventListener("click", async () => {
  authError.textContent = "";
  try {
    await signInWithPopup(auth, provider);
    window.location.href = "./index.html";
  } catch (error) {
    authError.textContent = getFriendlyAuthMessage(error.code);
  }
});

// Redirect if already logged in
onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.href = "./index.html";
  }
});