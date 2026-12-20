const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const calmMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

$("#year").textContent = new Date().getFullYear();

/* Phone menu */
const menuButton = $(".menu-button");
const siteNav = $("#site-nav");
function setMenu(open) {
  siteNav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", open);
  menuButton.textContent = open ? "Close" : "Menu";
}
menuButton.addEventListener("click", () => setMenu(!siteNav.classList.contains("open")));
siteNav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && siteNav.classList.contains("open")) { setMenu(false); menuButton.focus(); }
});

/* Open or closed, using Dubai time (UTC+4). Hours: Monday to Saturday, 8 AM to 8 PM */
function officeStatus(now = new Date()) {
  const dubai = new Date(now.getTime() + 4 * 3600 * 1000);
  const open = dubai.getUTCDay() !== 0 && dubai.getUTCHours() >= 8 && dubai.getUTCHours() < 20;
  return { open, text: open ? "Open now until 8 PM" : "Closed now. Emergency support 24/7" };
}
function showStatus() {
  const { open, text } = officeStatus();
  $("#status").classList.toggle("is-open", open);
  $("#status-text").textContent = text;
}
showStatus();
setInterval(showStatus, 60000);

/* Skyline layers move at different speeds */
const layers = $$(".hero [data-depth]");
if (!calmMotion) {
  let waiting = false;
  addEventListener("scroll", () => {
    if (waiting || scrollY > 1000) return;
    waiting = true;
    requestAnimationFrame(() => {
      layers.forEach((layer) => { layer.style.transform = `translateY(${scrollY * layer.dataset.depth}px)`; });
      waiting = false;
    });
  }, { passive: true });
}

/* The phone bar appears once the hero buttons are off screen */
new IntersectionObserver(([entry]) => {
  $(".phone-bar").classList.toggle("show", !entry.isIntersecting);
}).observe($(".hero .actions"));

/* Interactive building */
const explorer = $(".explorer");
const systemButtons = $$("[data-show]");
systemButtons.forEach((button) => button.addEventListener("click", () => {
  explorer.dataset.active = button.dataset.show;
  systemButtons.forEach((b) => {
    const on = b === button;
    b.setAttribute("aria-expanded", on);
    document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
  });
}));

/* Quote builder */
const form = $("#quote-form");
const joinWords = (list) => list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " and " + list.at(-1);
function quoteMessage() {
  const data = new FormData(form);
  const services = data.getAll("service").map((s) => /^(LPG|MEP)/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
  const building = data.get("building");
  const area = data.get("area").trim();
  let text = `Hello, I need a quote for ${services.length ? joinWords(services) : "fire safety work"}.`;
  if (building && building !== "Other") text += ` Building type: ${building.toLowerCase()}.`;
  if (area) text += ` Location: ${area}.`;
  return text;
}
form.addEventListener("input", () => { $("#message").textContent = quoteMessage(); });
form.addEventListener("submit", (e) => {
  e.preventDefault();
  open(`https://wa.me/971525274187?text=${encodeURIComponent(quoteMessage())}`, "_blank", "noopener");
});
