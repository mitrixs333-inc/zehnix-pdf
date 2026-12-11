import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const el = document.querySelector(a.getAttribute("href")!);
    if (!el) return;
    e.preventDefault();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }));

const mm = gsap.matchMedia();
mm.add({ desktop: "(min-width: 56rem)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
  const { desktop, reduce } = ctx.conditions!;
  if (reduce) {
    document.documentElement.classList.add("motion-off");
    return () => document.documentElement.classList.remove("motion-off");
  }

  if (desktop) {
    // Pinned narrative on desktop: cut line draws, page splits, chip appears.
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
    })
      .fromTo("#seam", { scaleY: 0, svgOrigin: "280 22" }, { scaleY: 1, svgOrigin: "280 22", duration: 0.3 }, 0)
      .fromTo("#L", { x: 0, rotation: 0, svgOrigin: "100 490" }, { x: -64, rotation: -5, svgOrigin: "100 490", duration: 0.45 }, 0.3)
      .fromTo("#R", { x: 0, rotation: 0, svgOrigin: "460 490" }, { x: 64, rotation: 5, svgOrigin: "460 490", duration: 0.45 }, 0.3)
      .fromTo("#chip", { opacity: 0, scale: 0.7, svgOrigin: "280 259" }, { opacity: 1, scale: 1, svgOrigin: "280 259", duration: 0.2 }, 0.62)
      .to(".cue", { opacity: 0, duration: 0.1 }, 0)
      .to({}, { duration: 0.15 });
  } else {
    // Mobile entrance: cut line draws, page splits, and "On your device" chip pops in.
    gsap.timeline({ delay: 0.25 })
      .fromTo("#seam", { scaleY: 0, svgOrigin: "280 22" }, { scaleY: 1, svgOrigin: "280 22", duration: 0.35, ease: "power2.out" }, 0)
      .fromTo("#L", { x: 0, rotation: 0, svgOrigin: "100 490" }, { x: -38, rotation: -4, svgOrigin: "100 490", duration: 0.55, ease: "power3.out" }, 0.2)
      .fromTo("#R", { x: 0, rotation: 0, svgOrigin: "460 490" }, { x: 38, rotation: 4, svgOrigin: "460 490", duration: 0.55, ease: "power3.out" }, 0.2)
      .fromTo("#chip", { opacity: 0, scale: 0.72, svgOrigin: "280 259" }, { opacity: 1, scale: 1, svgOrigin: "280 259", duration: 0.4, ease: "back.out(1.6)" }, 0.55);
  }

  gsap.to(".prog", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });

  // Promise: words brighten as you read, while keeping screen-reader text intact.
  const p = document.querySelector<HTMLElement>("#promise");
  if (p) {
    const full = p.textContent!.trim();
    p.setAttribute("aria-label", full);
    const words = full.split(/\s+/);
    p.textContent = "";
    words.forEach((w, i) => {
      const s = document.createElement("span");
      s.setAttribute("aria-hidden", "true");
      s.textContent = w + (i < words.length - 1 ? " " : "");
      p.append(s);
    });
    gsap.fromTo(p.children, { opacity: 0.5 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: p, start: "top 80%", end: "bottom 45%", scrub: true } });
  }

  // Ledger: each "never" gets struck through once.
  gsap.utils.toArray<HTMLElement>(".rows li").forEach((li) =>
    gsap.fromTo(li.querySelector(".x"), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: li, start: "top 85%", once: true } }));

  // Tool cards: calm staggered entrance, once.
  gsap.set(".card", { opacity: 0, y: 40 });
  ScrollTrigger.batch(".card", {
    start: "top 92%", once: true,
    onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, stagger: 0.12, duration: 1, ease: "power3.out", overwrite: true }),
  });
});

document.fonts.ready.then(() => ScrollTrigger.refresh());
addEventListener("load", () => ScrollTrigger.refresh());
