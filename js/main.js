const header = document.querySelector(".header");
const scrollThreshold = 80;

const updateHeader = () => {
  header.classList.toggle("is-compact", window.scrollY > scrollThreshold);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const navItems = [...document.querySelectorAll(".nav-list a")]
  .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
  .filter((item) => item.section);

const activeLineRatio = 0.4;

const getCurrentItem = () => {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

  if (atBottom) return navItems[navItems.length - 1];

  const activeLine = window.innerHeight * activeLineRatio;
  let current = null;

  navItems.forEach((item) => {
    if (item.section.getBoundingClientRect().top <= activeLine) current = item;
  });

  return current;
};

const updateActiveLink = () => {
  const current = getCurrentItem();

  navItems.forEach((item) => {
    if (item === current) {
      item.link.setAttribute("aria-current", "true");
    } else {
      item.link.removeAttribute("aria-current");
    }
  });
};

updateActiveLink();
window.addEventListener("scroll", updateActiveLink, { passive: true });
window.addEventListener("resize", updateActiveLink);

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.getElementById("site-nav");
const desktopQuery = window.matchMedia("(min-width: 901px)");

const setMenuOpen = (isOpen) => {
  header.classList.toggle("is-menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
};

// Menu desktop toggle

menuToggle.addEventListener("click", () => {
  const willOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  setMenuOpen(willOpen);

  if (willOpen) siteNav.querySelector("a").focus();
});

siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("is-menu-open")) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

desktopQuery.addEventListener("change", (event) => {
  if (event.matches) setMenuOpen(false);
});

// Theme Toggle Button

const themeToggle = document.querySelector(".theme-toggle");
const themeStorageKey = "theme";
const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

const getEffectiveTheme = () => {
  const manual = document.documentElement.dataset.theme;
  if (manual === "dark" || manual === "light") return manual;
  return systemDarkQuery.matches ? "dark" : "light";
};

const syncThemeToggle = () => {
  themeToggle.setAttribute("aria-checked", String(getEffectiveTheme() === "dark"));
};

syncThemeToggle();

themeToggle.addEventListener("click", () => {
  const next = getEffectiveTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(themeStorageKey, next);
  } catch {}
  syncThemeToggle();
});

systemDarkQuery.addEventListener("change", () => {
  if (!document.documentElement.dataset.theme) syncThemeToggle();
});

// Language Switch Button

const langSwitch = document.querySelector(".lang-switch");

const syncLangSwitch = (lang) => {
  langSwitch.setAttribute(
    "aria-label",
    lang === "es" ? "Switch language to English" : "Cambiar idioma a español"
  );
};

syncLangSwitch(document.documentElement.lang === "en" ? "en" : "es");

langSwitch.addEventListener("click", () => {
  const current = document.documentElement.lang === "en" ? "en" : "es";
  const next = current === "es" ? "en" : "es";
  setLanguage(next);
});

const langObserver = new MutationObserver(() => {
  syncLangSwitch(document.documentElement.lang === "en" ? "en" : "es");
});

langObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["lang"],
});

requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    document.documentElement.classList.add("is-ready");
  });
});