import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const h = a.getAttribute("href")!;
    if (h.length < 2) return;
    const el = document.querySelector<HTMLElement>(h);
    if (!el) return;
    e.preventDefault();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
    el.focus({ preventScroll: true });
    history.replaceState(null, "", h);
  }));

// Crisp desktop pointer-tracking spotlight glow on tool cards (zero cost on mobile touch).
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll<HTMLElement>("#tools .card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    }, { passive: true });
  });
}

const mm = gsap.matchMedia();
mm.add({ all: "(min-width: 0px)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
  const { reduce } = ctx.conditions!;
  if (reduce) {
    document.documentElement.classList.add("motion-off");
    return () => document.documentElement.classList.remove("motion-off");
  }

  // Soft immediate entrance on the hero copy (never leaves text invisible).
  gsap.from(".hero .eyebrow, .hero h1, .hero .sub, .hero .ctas, .hero .trust", {
    y: 16,
    opacity: 0,
    duration: 0.72,
    stagger: 0.06,
    ease: "power3.out",
    clearProps: "transform,opacity",
  });

  // Scrubbed sticky split narrative on ALL devices (mobile & desktop) inside tightly managed 100svh sticky container.
  gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom bottom", scrub: 0.55, invalidateOnRefresh: true },
  })
    .fromTo("#seam-glow", { scaleY: 0, svgOrigin: "280 18" }, { scaleY: 1, svgOrigin: "280 18", duration: 0.3 }, 0)
    .fromTo("#seam", { scaleY: 0, svgOrigin: "280 22" }, { scaleY: 1, svgOrigin: "280 22", duration: 0.3 }, 0)
    .fromTo(".art-glow", { scale: 0.92, opacity: 0.7 }, { scale: 1.16, opacity: 1, duration: 0.8 }, 0)
    .fromTo("#L", { x: 0, rotation: 0, svgOrigin: "100 490" }, { x: -64, rotation: -5, svgOrigin: "100 490", duration: 0.45 }, 0.3)
    .fromTo("#R", { x: 0, rotation: 0, svgOrigin: "460 490" }, { x: 64, rotation: 5, svgOrigin: "460 490", duration: 0.45 }, 0.3)
    .fromTo("#chip", { opacity: 0, scale: 0.72, svgOrigin: "280 259" }, { opacity: 1, scale: 1, svgOrigin: "280 259", duration: 0.2 }, 0.62)
    .to(".cue", { opacity: 0, duration: 0.1 }, 0);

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
    gsap.fromTo(p.children, { opacity: 0.38 }, { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 45%", scrub: true } });
  }

  // Ledger: each "never" gets struck through cleanly once scrolled into view.
  gsap.utils.toArray<HTMLElement>(".rows li").forEach((li) =>
    gsap.fromTo(li.querySelector(".x"), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: li, start: "top 85%", toggleActions: "play none none reverse" } }));

  // Tool cards: staggered entrance on scroll down, reverse smoothly when scrolling back up.
  gsap.set(".card", { opacity: 0, y: 36 });
  ScrollTrigger.batch(".card", {
    start: "top 92%",
    onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, stagger: 0.09, duration: 0.78, ease: "power3.out", overwrite: true }),
    onEnterBack: (b) => gsap.to(b, { opacity: 1, y: 0, stagger: 0.06, duration: 0.6, ease: "power3.out", overwrite: true }),
    onLeaveBack: (b) => gsap.to(b, { opacity: 0, y: 36, stagger: 0.06, duration: 0.45, ease: "power2.in", overwrite: true }),
  });
});

document.fonts.ready.then(() => ScrollTrigger.refresh());
addEventListener("load", () => ScrollTrigger.refresh());

window.addEventListener("zx-filter", (e: any) => {
  const filtering = !!e?.detail?.filtering;
  document.querySelectorAll<HTMLElement>("#tools .card:not([hidden])").forEach((c) => {
    gsap.killTweensOf(c);
    if (filtering || c.getBoundingClientRect().top < window.innerHeight * 0.95) {
      gsap.set(c, { opacity: 1, y: 0 });
    }
  });
  ScrollTrigger.refresh();
});

// Lazy-load seamless MotionSites background videos (skipped automatically on motion-off / lite / reduced-motion).
if (!document.documentElement.classList.contains("motion-off")) {
  const vids = [...document.querySelectorAll<HTMLVideoElement>("video[data-bg-src]")];
  const arm = (v: HTMLVideoElement) => {
    if (v.dataset.armed) return;
    v.dataset.armed = "1";
    const src = v.dataset.bgSrc;
    if (!src) return;
    v.src = src;
    const getBaseOp = () => {
      const th = document.documentElement.getAttribute("data-theme");
      const isLight = th === "light" || (!th && matchMedia("(prefers-color-scheme: light)").matches);
      if (v.classList.contains("hero-vid-bg")) return isLight ? 0.22 : 0.36;
      return isLight ? 0.16 : 0.24;
    };
    const FADE = 0.85;
    v.loop = false;
    const runFade = () => {
      if (!v.paused && v.duration && isFinite(v.duration)) {
        const t = v.currentTime;
        const rem = v.duration - t;
        let k = 1;
        if (t < FADE) k = t / FADE;
        else if (rem < FADE) k = Math.max(0, rem / FADE);
        v.style.setProperty("--v-fade", (getBaseOp() * k).toFixed(3));
        if (rem <= 0.14) {
          v.style.setProperty("--v-fade", "0");
          v.currentTime = 0.02;
          v.play().catch(() => {});
        }
      }
      requestAnimationFrame(runFade);
    };
    v.addEventListener("ended", () => {
      v.style.setProperty("--v-fade", "0");
      v.currentTime = 0.02;
      v.play().catch(() => {});
    });
    v.addEventListener("canplay", () => {
      v.classList.add("is-playing");
      v.play().catch(() => {});
      requestAnimationFrame(runFade);
    }, { once: true });
    v.load();
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          arm(en.target as HTMLVideoElement);
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "250px" });
    vids.forEach((v) => io.observe(v));
  } else {
    vids.forEach(arm);
  }
}

// Smooth desktop 3D perspective tilt on hero split-page stage & PDF Studio preview
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !document.documentElement.classList.contains("motion-off")) {
  const bindTilt = (el: HTMLElement | null, host: HTMLElement | null, maxDeg: number) => {
    if (!el || !host) return;
    host.addEventListener("pointermove", (e) => {
      const r = host.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `rotateY(${(px * maxDeg).toFixed(2)}deg) rotateX(${(-py * maxDeg).toFixed(2)}deg)`;
    }, { passive: true });
    host.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  };
  bindTilt(document.querySelector<HTMLElement>(".art-stage"), document.getElementById("hero"), 9);
  bindTilt(document.querySelector<HTMLElement>(".studio-mock"), document.querySelector<HTMLElement>(".studio-feat"), 10);
}
