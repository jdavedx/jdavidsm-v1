const header = document.querySelector(".header");
const scrollThreshold = 80;

const updateHeader = () => {
  header.classList.toggle("is-compact", window.scrollY > scrollThreshold);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });