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

// Crisp desktop pointer-tracking spotlight glow (cached rect + rAF throttled — zero layout thrash).
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll<HTMLElement>("#tools .card").forEach((card) => {
    let rect: DOMRect | null = null;
    let raf = 0;
    let px = 50;
    let py = 50;
    card.addEventListener("pointerenter", () => { rect = card.getBoundingClientRect(); }, { passive: true });
    card.addEventListener("pointermove", (e) => {
      if (!rect) rect = card.getBoundingClientRect();
      px = ((e.clientX - rect.left) / rect.width) * 100;
      py = ((e.clientY - rect.top) / rect.height) * 100;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          card.style.setProperty("--mx", `${px.toFixed(1)}%`);
          card.style.setProperty("--my", `${py.toFixed(1)}%`);
        });
      }
    }, { passive: true });
    card.addEventListener("pointerleave", () => { rect = null; });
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

  // Liquid-smooth scrubbed sticky split narrative on ALL devices (mobile & desktop).
  gsap.timeline({
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom bottom", scrub: 0.9, invalidateOnRefresh: true },
  })
    .fromTo("#seam-glow", { scaleY: 0, opacity: 0, svgOrigin: "280 18" }, { scaleY: 1, opacity: 0.18, svgOrigin: "280 18", duration: 0.42, ease: "power2.out" }, 0)
    .fromTo("#seam", { scaleY: 0, svgOrigin: "280 22" }, { scaleY: 1, svgOrigin: "280 22", duration: 0.42, ease: "power2.out" }, 0)
    .fromTo(".art-glow", { scale: 0.92, opacity: 0.7 }, { scale: 1.14, opacity: 1, duration: 0.85, ease: "sine.inOut" }, 0)
    .fromTo("#L", { x: 0, rotation: 0, svgOrigin: "100 490" }, { x: -60, rotation: -4.5, svgOrigin: "100 490", duration: 0.52, ease: "power2.inOut" }, 0.3)
    .fromTo("#R", { x: 0, rotation: 0, svgOrigin: "460 490" }, { x: 60, rotation: 4.5, svgOrigin: "460 490", duration: 0.52, ease: "power2.inOut" }, 0.3)
    .fromTo("#chip", { opacity: 0, scale: 0.8, svgOrigin: "280 259" }, { opacity: 1, scale: 1, svgOrigin: "280 259", duration: 0.24, ease: "power2.out" }, 0.62)
    .to(".cue", { opacity: 0, duration: 0.14, ease: "power1.out" }, 0);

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

// Single shared rAF fade-loop manager + IntersectionObserver auto pause/play off-screen.
if (!document.documentElement.classList.contains("motion-off")) {
  const vids = [...document.querySelectorAll<HTMLVideoElement>("video[data-bg-src]")];
  const active = new Set<HTMLVideoElement>();
  let rafId = 0;
  const FADE = 0.85;

  const getBaseOp = (v: HTMLVideoElement) => {
    const th = document.documentElement.getAttribute("data-theme");
    const isLight = th === "light" || (!th && matchMedia("(prefers-color-scheme: light)").matches);
    if (v.classList.contains("hero-vid-bg")) return isLight ? 0.22 : 0.36;
    return isLight ? 0.16 : 0.24;
  };

  const stepAll = () => {
    rafId = 0;
    if (document.hidden) return;
    let keep = false;
    active.forEach((v) => {
      if (v.paused || !v.duration || !isFinite(v.duration)) {
        if (v.dataset.inView === "1") keep = true;
        return;
      }
      keep = true;
      const t = v.currentTime;
      const rem = v.duration - t;
      let k = 1;
      if (t < FADE) k = t / FADE;
      else if (rem < FADE) k = Math.max(0, rem / FADE);
      v.style.setProperty("--v-fade", (getBaseOp(v) * k).toFixed(3));
      if (rem <= 0.12 && !v.seeking) {
        v.style.setProperty("--v-fade", "0");
        v.currentTime = 0.02;
      }
    });
    if (keep) rafId = requestAnimationFrame(stepAll);
  };

  const wake = () => {
    if (!rafId && active.size > 0 && !document.hidden) {
      rafId = requestAnimationFrame(stepAll);
    }
  };

  const arm = (v: HTMLVideoElement) => {
    if (v.dataset.armed) return;
    v.dataset.armed = "1";
    const src = v.dataset.bgSrc;
    if (!src) return;
    v.loop = false;
    v.src = src;
    v.addEventListener("ended", () => {
      if (v.seeking) return;
      v.style.setProperty("--v-fade", "0");
      v.currentTime = 0.02;
      v.play().catch(() => {});
      wake();
    });
    v.addEventListener("canplay", () => {
      v.classList.add("is-playing");
      if (v.dataset.inView === "1" && !document.hidden) {
        v.play().catch(() => {});
        active.add(v);
        wake();
      }
    }, { once: true });
    v.load();
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const v = en.target as HTMLVideoElement;
        if (en.isIntersecting) {
          v.dataset.inView = "1";
          arm(v);
          if (v.readyState >= 2 && !document.hidden) {
            v.play().catch(() => {});
            active.add(v);
            wake();
          }
        } else {
          v.dataset.inView = "0";
          active.delete(v);
          if (!v.paused) v.pause();
        }
      });
    }, { rootMargin: "120px" });
    vids.forEach((v) => io.observe(v));
  } else {
    vids.forEach((v) => { v.dataset.inView = "1"; arm(v); });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      active.forEach((v) => { if (!v.paused) v.pause(); });
    } else {
      active.forEach((v) => {
        if (v.dataset.inView === "1" && v.readyState >= 2) v.play().catch(() => {});
      });
      wake();
    }
  });
}

// Smooth desktop 3D perspective tilt (cached rect + rAF throttled, eases back smoothly on leave).
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !document.documentElement.classList.contains("motion-off")) {
  const bindTilt = (el: HTMLElement | null, host: HTMLElement | null, maxDeg: number) => {
    if (!el || !host) return;
    let rect: DOMRect | null = null;
    let raf = 0;
    let px = 0;
    let py = 0;
    host.addEventListener("pointerenter", () => {
      rect = host.getBoundingClientRect();
      el.style.transition = "none";
    }, { passive: true });
    host.addEventListener("pointermove", (e) => {
      if (!rect) rect = host.getBoundingClientRect();
      px = (e.clientX - rect.left) / rect.width - 0.5;
      py = (e.clientY - rect.top) / rect.height - 0.5;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          el.style.transform = `rotateY(${(px * maxDeg).toFixed(2)}deg) rotateX(${(-py * maxDeg).toFixed(2)}deg)`;
        });
      }
    }, { passive: true });
    host.addEventListener("pointerleave", () => {
      rect = null;
      el.style.transition = "transform 360ms cubic-bezier(.22,1,.36,1)";
      el.style.transform = "";
    });
  };
  bindTilt(document.querySelector<HTMLElement>(".art-stage"), document.getElementById("hero"), 9);
  bindTilt(document.querySelector<HTMLElement>(".studio-mock"), document.querySelector<HTMLElement>(".studio-feat"), 10);
}
