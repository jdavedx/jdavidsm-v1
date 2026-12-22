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