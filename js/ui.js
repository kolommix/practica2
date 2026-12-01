const THEMES = ["light", "dark", "corporate"];
const THEME_ICONS = { light: "☾", dark: "☀", corporate: "◈" };
const THEME_TITLES = { light: "Светлая тема", dark: "Тёмная тема", corporate: "Корпоративная тема" };

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function setTheme(name) {
  document.documentElement.setAttribute("data-theme", name);
  localStorage.setItem("theme", name);
  const icon = document.getElementById("themeIcon");
  const btn = document.getElementById("themeBtn");
  if (icon) icon.textContent = THEME_ICONS[name];
  if (btn) {
    btn.setAttribute("aria-label", "Тема: " + THEME_TITLES[name]);
    btn.title = THEME_TITLES[name];
    btn.setAttribute("aria-pressed", name === "dark" ? "true" : "false");
  }
}

function initTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  setTheme(current);

  const btn = document.getElementById("themeBtn");
  if (btn) {
    btn.addEventListener("click", () => {
      const now = document.documentElement.getAttribute("data-theme");
      const next = THEMES[(THEMES.indexOf(now) + 1) % THEMES.length];
      setTheme(next);
    });
  }

  const picker = document.getElementById("accent");
  const savedAccent = localStorage.getItem("accent");
  if (picker) {
    if (savedAccent) picker.value = savedAccent;
    picker.addEventListener("input", () => {
      const rgb = hexToRgb(picker.value);
      document.documentElement.style.setProperty("--accent", picker.value);
      document.documentElement.style.setProperty("--accent-rgb", rgb.join(", "));
      localStorage.setItem("accent", picker.value);
    });
  }

  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", (event) => {
    if (localStorage.getItem("theme")) return;
    setTheme(event.matches ? "dark" : "light");
  });
}

function showToast(text, type) {
  const box = document.getElementById("toasts");
  if (!box) return;
  const toast = document.createElement("div");
  toast.className = "toast" + (type === "error" ? " err" : "");
  toast.setAttribute("role", "status");
  toast.textContent = text;
  box.append(toast);
  setTimeout(() => toast.remove(), 4000);
}

function initAccordion() {
  const root = document.getElementById("accordion");
  if (!root) return;
  root.addEventListener("click", (event) => {
    const btn = event.target.closest(".acc-btn");
    if (!btn) return;
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    panel.hidden = open;
  });
}

function initTabs() {
  const list = document.querySelector(".tabs-list");
  if (!list) return;
  const tabs = [...list.querySelectorAll(".tab")];

  function select(index) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      if (panel) panel.hidden = !active;
    });
    tabs[index].focus();
  }

  list.addEventListener("click", (event) => {
    const tab = event.target.closest(".tab");
    if (!tab) return;
    select(tabs.indexOf(tab));
  });

  list.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(document.activeElement);
    if (index === -1) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      select((index + 1) % tabs.length);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      select((index - 1 + tabs.length) % tabs.length);
    }
    if (event.key === "Home") {
      event.preventDefault();
      select(0);
    }
    if (event.key === "End") {
      event.preventDefault();
      select(tabs.length - 1);
    }
  });
}

function openModal() {
  const modal = document.getElementById("modal");
  if (!modal) return;
  modal.showModal();
  const first = modal.querySelector("input");
  if (first) first.focus();
}

function initModal() {
  const modal = document.getElementById("modal");
  if (!modal) return;

  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-open-modal]")) {
      openModal();
    }
    if (event.target.closest("[data-close-modal]")) {
      modal.close();
    }
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });

  const form = document.getElementById("modalForm");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("modalName");
      const phone = document.getElementById("modalPhone");
      const nameError = document.getElementById("modalNameError");
      const phoneError = document.getElementById("modalPhoneError");

      let ok = true;
      if (name.value.trim().length < 2) {
        nameError.textContent = "Введите имя";
        name.setAttribute("aria-invalid", "true");
        ok = false;
      } else {
        nameError.textContent = "";
        name.removeAttribute("aria-invalid");
      }

      if (phone.value.replace(/\D/g, "").length < 11) {
        phoneError.textContent = "Нужен номер из 11 цифр";
        phone.setAttribute("aria-invalid", "true");
        ok = false;
      } else {
        phoneError.textContent = "";
        phone.removeAttribute("aria-invalid");
      }

      if (!ok) return;

      modal.close();
      form.reset();
      showToast("Заявка отправлена, мы перезвоним");
    });
  }
}

const validators = {
  name: (value) => (value.trim().length >= 2 ? "" : "Имя должно быть не короче 2 символов"),
  email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Похоже, в адресе ошибка"),
  phone: (value) => (value.replace(/\D/g, "").length >= 11 ? "" : "Введите номер полностью"),
  message: (value) => (value.trim().length >= 20 ? "" : "Опишите ситуацию, минимум 20 символов"),
  agree: (value, field) => (field.checked ? "" : "Без согласия отправить нельзя")
};

function initForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  function check(field) {
    const name = field.name;
    const rule = validators[name];
    if (!rule) return true;
    const message = rule(field.value, field);
    const box = document.getElementById(name + "Error");
    if (box) box.textContent = message;
    if (message) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
    return message === "";
  }

  form.addEventListener("focusout", (event) => {
    if (event.target.matches("input, textarea, select")) check(event.target);
  });

  let timer = null;
  form.addEventListener("input", (event) => {
    if (!event.target.matches("input, textarea")) return;
    clearTimeout(timer);
    const field = event.target;
    timer = setTimeout(() => check(field), 400);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = [...form.querySelectorAll("input, textarea")].filter((el) => el.name);
    const results = fields.map((field) => check(field));

    if (results.every(Boolean)) {
      form.reset();
      fields.forEach((field) => field.removeAttribute("aria-invalid"));
      showToast("Обращение отправлено");
    } else {
      showToast("Проверьте выделенные поля", "error");
      const firstBad = form.querySelector("[aria-invalid='true']");
      if (firstBad) firstBad.focus();
    }
  });
}

function initNavHighlight() {
  const links = [...document.querySelectorAll(".nav-link")];
  if (links.length === 0) return;

  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const active = link.getAttribute("href") === "#" + entry.target.id;
          if (active) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}
