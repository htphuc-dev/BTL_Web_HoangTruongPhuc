"use strict";

const page = document.documentElement;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const motionToggle = document.querySelector("#motion-toggle");
const typedRole = document.querySelector("#typed-role");
const roles = [typedRole.textContent, "Software Developer", "AI & IoT Enthusiast"];
const scene = document.querySelector(".hero-art");
const orbit = scene.querySelector(".orbit-scene");
const progress = document.querySelector(".reading-progress");
const marqueeViewport = document.querySelector(".marquee-viewport");
const marqueeTrack = marqueeViewport.querySelector(".marquee-track");

let motionPaused = false;
let motionRunning = false;
let typingTimer;
let roleIndex = 0;
let characterCount = roles[0].length;
let erasing = true;
let parallaxFrame;
let readingFrame;

function updateRole() {
    const role = roles[roleIndex];
    characterCount += erasing ? -1 : 1;
    typedRole.textContent = role.slice(0, characterCount);

    if (characterCount === 0) {
        roleIndex = (roleIndex + 1) % roles.length;
        erasing = false;
        typingTimer = setTimeout(updateRole, 220);
    } else if (!erasing && characterCount === role.length) {
        erasing = true;
        typingTimer = setTimeout(updateRole, 2400);
    } else {
        typingTimer = setTimeout(updateRole, erasing ? 28 : 66);
    }
}

function resetParallax() {
    cancelAnimationFrame(parallaxFrame);
    orbit.style.removeProperty("--parallax-x");
    orbit.style.removeProperty("--parallax-y");
}

function syncMotion() {
    motionRunning = !reducedMotion.matches && !motionPaused && !document.hidden;
    page.dataset.motion = reducedMotion.matches ? "reduced" : motionRunning ? "running" : "paused";
    motionToggle.hidden = reducedMotion.matches;
    motionToggle.querySelector("span").textContent = motionPaused ? "Tiếp tục chuyển động" : "Tạm dừng chuyển động";
    motionToggle.querySelector("use").setAttribute("href", motionPaused ? "#i-play" : "#i-pause");

    clearTimeout(typingTimer);
    typedRole.textContent = roles[roleIndex];
    characterCount = roles[roleIndex].length;
    erasing = true;
    if (motionRunning) {
        typingTimer = setTimeout(updateRole, 2400);
    } else {
        resetParallax();
    }
}

motionToggle.addEventListener("click", () => {
    motionPaused = !motionPaused;
    syncMotion();
});
reducedMotion.addEventListener("change", syncMotion);
finePointer.addEventListener("change", resetParallax);
document.addEventListener("visibilitychange", syncMotion);

scene.addEventListener("pointermove", ({ clientX, clientY, pointerType }) => {
    if (!motionRunning || !finePointer.matches || pointerType !== "mouse") return;
    cancelAnimationFrame(parallaxFrame);
    parallaxFrame = requestAnimationFrame(() => {
        const { left, top, width, height } = scene.getBoundingClientRect();
        orbit.style.setProperty("--parallax-x", `${((clientX - left) / width - 0.5) * 18}px`);
        orbit.style.setProperty("--parallax-y", `${((clientY - top) / height - 0.5) * 14}px`);
    });
});
scene.addEventListener("pointerleave", resetParallax);

const marqueeCopy = marqueeTrack.firstElementChild.cloneNode(true);
marqueeCopy.classList.add("marquee-copy");
marqueeCopy.setAttribute("aria-hidden", "true");
marqueeTrack.append(marqueeCopy);

function sizeMarquee() {
    marqueeViewport.style.setProperty("--marquee-width", `${marqueeViewport.clientWidth}px`);
}
if ("ResizeObserver" in window) {
    const marqueeObserver = new ResizeObserver(sizeMarquee);
    marqueeObserver.observe(marqueeViewport);
} else {
    window.addEventListener("resize", sizeMarquee);
}
sizeMarquee();

if ("IntersectionObserver" in window) {
    for (const group of document.querySelectorAll("[data-stagger]")) {
        Array.from(group.children).forEach((card, index) => {
            card.style.setProperty("--reveal-delay", `${index * 52}ms`);
        });
    }
    const revealObserver = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
            if (!isIntersecting) continue;
            revealObserver.unobserve(target);
            if (!motionRunning) continue;
            target.classList.add("is-revealed");
            setTimeout(() => target.classList.remove("is-revealed"), 800);
        }
    }, { threshold: 0.12 });
    document.querySelectorAll("[data-reveal]").forEach((section) => revealObserver.observe(section));
}

function updateProgress() {
    if (readingFrame) return;
    readingFrame = requestAnimationFrame(() => {
        const scrollable = page.scrollHeight - page.clientHeight;
        const ratio = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
        progress.style.transform = `scaleX(${ratio})`;
        readingFrame = undefined;
    });
}
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
window.addEventListener("load", updateProgress);

syncMotion();
updateProgress();
