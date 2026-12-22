const $ = id => document.getElementById(id);
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Theme: System, Light or Dark
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const themeSelect = $("theme");
try { themeSelect.value = localStorage.getItem("theme") || "system"; } catch (e) {}

function applyTheme() {
  const choice = themeSelect.value;
  const dark = choice === "dark" || (choice === "system" && systemDark.matches);
  root.dataset.theme = dark ? "dark" : "light";
}
themeSelect.addEventListener("change", () => {
  try { localStorage.setItem("theme", themeSelect.value); } catch (e) {}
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
const sections = [...document.querySelectorAll("section[id]")];
const links = [...menu.querySelectorAll("a")];
function onScroll() {
  const max = root.scrollHeight - innerHeight;
  $("progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  $("top").classList.toggle("show", scrollY > 500);

  let current = "home";
  sections.forEach(s => { if (s.getBoundingClientRect().top < 150) current = s.id; });
  if (max > 0 && scrollY >= max - 2) current = "contact";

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
addEventListener("resize", onScroll);
document.fonts.ready.then(onScroll);
onScroll();

// Reveal sections as they appear
if ("IntersectionObserver" in window && !reduced) {
  root.classList.add("js");
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -60px 0px" });
  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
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
  $("status").textContent = "Sending…";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error();
    form.reset();
    $("status").textContent = "Message sent.";
  } catch (error) {
    $("status").textContent = "Message not sent. Please email to " + email;
  }
});

$("year").textContent = new Date().getFullYear();
