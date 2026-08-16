// public/js/auth.js — handles both login.html and register.html forms

function nextUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("next") || "/index.html";
}

const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("login-error");
    const btn = document.getElementById("login-btn");
    errorEl.classList.remove("show");
    btn.disabled = true;
    btn.textContent = "Signing in…";

    try {
      await api("/api/auth/login", {
        method: "POST",
        body: {
          email: loginForm.email.value.trim(),
          password: loginForm.password.value,
        },
      });
      window.location.href = nextUrl();
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.classList.add("show");
      btn.disabled = false;
      btn.textContent = "Sign in";
    }
  });
}

const registerForm = document.getElementById("register-form");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("register-error");
    const btn = document.getElementById("register-btn");
    errorEl.classList.remove("show");
    btn.disabled = true;
    btn.textContent = "Creating account…";

    try {
      await api("/api/auth/register", {
        method: "POST",
        body: {
          name: registerForm.name.value.trim(),
          email: registerForm.email.value.trim(),
          password: registerForm.password.value,
        },
      });
      window.location.href = nextUrl();
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.classList.add("show");
      btn.disabled = false;
      btn.textContent = "Create account";
    }
  });
}
