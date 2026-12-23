const $ = id => document.getElementById(id);
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = document.querySelector("header");
const sections = [...document.querySelectorAll("main > section")];

// Theme: follows the system until the visitor uses the toggle
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const themeBtn = $("theme");
let choice = null;
try { choice = localStorage.getItem("theme"); } catch (e) {}

function applyTheme() {
  const dark = choice === "dark" || (choice !== "light" && systemDark.matches);
  root.dataset.theme = dark ? "dark" : "light";
  themeBtn.setAttribute("aria-checked", dark);
}
themeBtn.addEventListener("click", () => {
  choice = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", choice); } catch (e) {}
  applyTheme();
});
systemDark.addEventListener("change", applyTheme);
applyTheme();

// Mobile menu
const menu = $("menu");
const menuBtn = $("menuBtn");
function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
}
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
document.addEventListener("click", e => {
  if (!menuBtn.contains(e.target) && (!menu.contains(e.target) || e.target.closest("a"))) setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    menuBtn.focus();
  }
});

// Scroll progress, active link and back-to-top
const links = [...menu.querySelectorAll("a")];
function onScroll() {
  const max = root.scrollHeight - innerHeight;
  $("progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  $("top").classList.toggle("show", scrollY > 500);

  let current = "home";
  sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight / 2) current = s.id; });

  links.forEach(link => {
    const active = link.hash === "#" + current;
    link.classList.toggle("active", active);
    if (active) {
      $("indicator").style.width = link.offsetWidth + "px";
      $("indicator").style.transform = `translateX(${link.offsetLeft}px)`;
    }
  });
}
addEventListener("scroll", onScroll, { passive: true });

// Card deck: tall cards scroll fully before being covered
function stack() {
  const h = header.offsetHeight;
  root.style.setProperty("--header", h + "px");
  sections.forEach(s => {
    s.style.top = Math.min(h, innerHeight - s.offsetHeight) + "px";
  });
  onScroll();
}

function goTo(id) {
  const index = sections.findIndex(s => s.id === id);
  if (index < 0) return false;
  scrollTo(0, sections.slice(0, index).reduce((sum, s) => sum + s.offsetHeight, 0));
  return true;
}

document.addEventListener("click", e => {
  const link = e.target.closest('a[href^="#"]');
  if (link && goTo(link.hash.slice(1))) {
    e.preventDefault();
    history.pushState(null, "", link.hash);
  }
});

// Bring a covered card back when keyboard focus moves into it
document.querySelector("main").addEventListener("focusin", e => {
  const section = e.target.closest("section");
  const next = sections[sections.indexOf(section) + 1];
  if (next && e.target.getBoundingClientRect().bottom > next.getBoundingClientRect().top) {
    goTo(section.id);
  }
});

if ("ResizeObserver" in window) {
  const resizer = new ResizeObserver(stack);
  sections.forEach(s => resizer.observe(s));
}
addEventListener("resize", stack);
addEventListener("popstate", () => goTo(location.hash.slice(1) || "home"));
addEventListener("load", () => goTo(location.hash.slice(1)));
document.fonts.ready.then(stack);
stack();

// Draw the timeline when it appears
if ("IntersectionObserver" in window && !reduced) {
  root.classList.add("js");
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  observer.observe($("experience"));
}

// Typing effect
const words = ["Zoho Developer", "Consultant", "Programmer", "Creative Thinker"];
let word = 0, count = words[0].length, deleting = true;
function type() {
  count += deleting ? -1 : 1;
  $("typing").textContent = words[word].slice(0, count);
  let delay = deleting ? 50 : 100;
  if (!deleting && count === words[word].length) {
    deleting = true;
    delay = 1500;
  } else if (deleting && count === 0) {
    deleting = false;
    word = (word + 1) % words.length;
    delay = 400;
  }
  setTimeout(type, delay);
}
if (!reduced) setTimeout(type, 1500);

// Copy email
const email = "sachinvennilavan01@gmail.com";
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(email);
    $("status").textContent = "Email copied.";
  } catch (e) {
    $("status").textContent = "Copy this address: " + email;
  }
});

// Contact form
$("form").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target;
  const send = form.querySelector("button:not([type])");
  send.disabled = true;
  $("status").textContent = "Sending…";
  try {
    const response = await fetch(form.action, { method: "POST", body: new FormData(form) });
    if (!response.ok) throw new Error();
    form.reset();
    $("status").textContent = "Message sent.";
  } catch (error) {
    $("status").textContent = "Message not sent. Please email " + email;
  }
  send.disabled = false;
});

$("year").textContent = new Date().getFullYear();
