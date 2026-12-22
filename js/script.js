
// Initialize AOS
const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

AOS.init({
    duration: reducedMotion ? 0 : 1000,
    once: true,
    offset: 100,
    disable: reducedMotion
});


// Typing animation
const typingText = document.getElementById("typing-text");

const words = [
    "Web Developer",
    "Python Developer",
    "Programmer",
    "Creative Thinker"
];

let wordIndex = 0;
let charIndex = 0;
let deleting = false;

function typeEffect() {

    const currentWord = words[wordIndex];

    charIndex += deleting ? -1 : 1;

    typingText.textContent =
        currentWord.substring(0, charIndex);

    let speed = deleting ? 50 : 100;

    if (!deleting && charIndex === currentWord.length) {
        deleting = true;
        speed = 1500;
    } else if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        speed = 500;
    }

    setTimeout(typeEffect, speed);
}

if (typingText && !reducedMotion) {
    typeEffect();
} else if (typingText) {
    typingText.textContent = words[0];
}


// Automatic year
document.getElementById("year").textContent =
    new Date().getFullYear();


// Navbar active link
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

function updateActiveLink() {

    let current = "home";

    sections.forEach(section => {

        if (window.scrollY >= section.offsetTop - 150) {
            current = section.id;
        }

    });

    navLinks.forEach(link => {

        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + current
        );

    });
}

window.addEventListener("scroll", updateActiveLink, {
    passive: true
});

updateActiveLink();


// Close mobile navbar
const navbarMenu = document.getElementById("navbarMenu");

navLinks.forEach(link => {

    link.addEventListener("click", () => {

        if (navbarMenu.classList.contains("show")) {

            bootstrap.Collapse
                .getOrCreateInstance(navbarMenu)
                .hide();

        }

    });

});


// Console message
console.log("Portfolio website loaded successfully!");
