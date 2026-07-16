/* ================= AUTH (localStorage) ================= */
const USERS_KEY = "esflix_users";
const SESSION_KEY = "esflix_session";

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function setSession(user) {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    })
  );
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function showAuthMessage(text, type = "error") {
  const box = document.getElementById("authMessage");
  if (!box) {
    alert(text);
    return;
  }

  box.textContent = text;
  box.className = `auth-message ${type}`;
  box.hidden = false;
}

function findUserByEmail(email) {
  return getUsers().find((user) => user.email === email.toLowerCase());
}

function prefillEmailFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const email = params.get("email");
  const emailInput = document.getElementById("email");

  if (email && emailInput) {
    emailInput.value = email;
  }

  const message = params.get("msg");
  if (message) {
    showAuthMessage(decodeURIComponent(message), "success");
  }
}

/* ================= LANDING PAGE MASUK ================= */
const landingMasukBtn = document.getElementById("landingMasukBtn");
const landingEmail = document.getElementById("landingEmail");

if (landingMasukBtn && landingEmail) {
  function handleLandingMasuk() {
    const email = landingEmail.value.trim().toLowerCase();
    const msgBox = document.getElementById("landingMessage");

    if (!email || !email.includes("@")) {
      if (msgBox) {
        msgBox.hidden = false;
        msgBox.className = "landing-message error";
        msgBox.textContent = "Masukkan email yang valid dulu.";
      }
      return;
    }

    const user = findUserByEmail(email);

    if (user) {
      // Email sudah terdaftar -> ke login, email sudah terisi
      const msg = encodeURIComponent("Email sudah terdaftar. Masukkan password untuk masuk.");
      window.location.href = `../page-login/login.html?email=${encodeURIComponent(email)}&msg=${msg}`;
    } else {
      // Email belum terdaftar -> ke signup
      const msg = encodeURIComponent("Email belum terdaftar. Silakan buat akun dulu.");
      window.location.href = `../page-signup/signup.html?email=${encodeURIComponent(email)}&msg=${msg}`;
    }
  }

  landingMasukBtn.addEventListener("click", handleLandingMasuk);
  landingEmail.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleLandingMasuk();
    }
  });
}

/* ================= SIGN UP ================= */
const signupForm = document.getElementById("signupForm");

if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const firstName = document.getElementById("first-name").value.trim();
    const lastName = document.getElementById("last-name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    if (!firstName || !lastName || !email || !password) {
      showAuthMessage("Semua field wajib diisi.");
      return;
    }

    if (password.length < 6) {
      showAuthMessage("Password minimal 6 karakter.");
      return;
    }

    const users = getUsers();
    const exists = users.some((user) => user.email === email);

    if (exists) {
      showAuthMessage("Email sudah terdaftar. Silakan login.");
      return;
    }

    users.push({
      firstName,
      lastName,
      email,
      password,
      createdAt: new Date().toISOString(),
    });

    saveUsers(users);
    setSession({ firstName, lastName, email });

    showAuthMessage("Pendaftaran berhasil! Mengalihkan...", "success");
    setTimeout(() => {
      window.location.href = "../page-home/home.html";
    }, 800);
  });
}

/* ================= LOGIN ================= */
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    const users = getUsers();
    const user = users.find(
      (item) => item.email === email && item.password === password
    );

    if (!user) {
      showAuthMessage("Email atau password salah.");
      return;
    }

    setSession(user);
    showAuthMessage("Login berhasil! Mengalihkan...", "success");
    setTimeout(() => {
      window.location.href = "../page-home/home.html";
    }, 800);
  });
}

/* ================= SESSION UI (Home / Browse) ================= */
function initAuthUI() {
  const session = getSession();
  const userLabel = document.getElementById("userLabel");
  const logoutBtn = document.getElementById("logoutBtn");

  if (userLabel) {
    if (session) {
      userLabel.textContent = `Halo, ${session.firstName}`;
      userLabel.hidden = false;
    } else {
      userLabel.hidden = true;
    }
  }

  if (logoutBtn) {
    logoutBtn.hidden = !session;
    logoutBtn.addEventListener("click", () => {
      clearSession();
      window.location.href = "../page-landingpage/landingpage.html";
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  prefillEmailFromQuery();
  initAuthUI();
});
