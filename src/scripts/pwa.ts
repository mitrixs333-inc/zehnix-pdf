const $ = (id: string) => document.getElementById(id);
let toastTimer: number | undefined;

// Theme toggle (dark / light), persisted in localStorage
const THEME_KEY = "zehnix-pdf-theme";
function applyTheme(t: string | null) {
  const root = document.documentElement;
  const tc = $("meta-tc") as HTMLMetaElement | null;
  if (t === "light" || t === "dark") {
    root.dataset.theme = t;
    if (tc) tc.content = t === "light" ? "#FFF5F5" : "#0D090F";
  } else {
    delete root.dataset.theme;
    if (tc) tc.content = matchMedia("(prefers-color-scheme: light)").matches ? "#FFF5F5" : "#0D090F";
  }
}
try { applyTheme(localStorage.getItem(THEME_KEY)); } catch {}
const tbtn = $("theme-btn");
if (tbtn) {
  tbtn.onclick = () => {
    const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    const next = cur === "light" ? "dark" : "light";
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
  };
}

const toast = (msg: string, btn?: { label: string; fn: () => void }) => {
  const t = $("toast")!;
  clearTimeout(toastTimer);
  t.textContent = msg;
  if (btn) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = btn.label;
    b.onclick = btn.fn;
    t.append(b);
  } else {
    toastTimer = window.setTimeout(() => (t.hidden = true), 8000);
  }
  t.hidden = false;
};

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  const had = !!navigator.serviceWorker.controller;
  const busy = () => { const t = $("tool"); return !!t && !t.hidden; };
  navigator.serviceWorker.register("/sw.js").then((reg) => {
    const check = () => { if (navigator.onLine) reg.update().catch(() => {}); };
    addEventListener("online", check);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
    setInterval(check, 30 * 60 * 1000);
  });
  navigator.serviceWorker.ready.then((r) => r.active?.postMessage("ENSURE"));
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!had || reloaded) return;
    if (busy()) return toast("Updated. Reload when you are done.", { label: "Reload", fn: () => location.reload() });
    reloaded = true;
    location.reload();
  });
}

// Install prompt: only show on non-tool pages so it never covers sticky tool action buttons.
const KEY = "zehnix-pdf-install-dismissed";
const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
if (standalone) navigator.storage?.persist?.();
const dismissed = () => { try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < 7 * 864e5; } catch { return false; } };
const btn = $("install") as HTMLButtonElement | null, bar = $("ibar"), yes = $("ibar-yes") as HTMLButtonElement, no = $("ibar-no") as HTMLButtonElement;
let ev: any = null;

function showBar(msg: string, canInstall: boolean) {
  if (!bar || standalone || dismissed() || $("drop") || $("tool")) return;
  $("ibar-t")!.textContent = msg; yes.hidden = !canInstall; no.textContent = canInstall ? "Not now" : "Got it"; bar.hidden = false;
}
async function install() {
  if (!ev) return toast("On iPhone: tap Share, then Add to Home Screen.");
  ev.prompt(); await ev.userChoice; ev = null;
  if (bar) bar.hidden = true; if (btn) btn.hidden = true;
}
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); ev = e;
  if (btn && !standalone) btn.hidden = false;
  setTimeout(() => showBar("Install Zehnix-PDF to use it offline, like an app.", true), 3000);
});
addEventListener("appinstalled", () => { navigator.storage?.persist?.(); ev = null; if (bar) bar.hidden = true; if (btn) btn.hidden = true; });
if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) {
  if (btn) btn.hidden = false;
  setTimeout(() => showBar("To install: tap Share, then Add to Home Screen.", false), 3000);
}
if (btn) btn.onclick = install;
yes.onclick = install;
no.onclick = () => { if (bar) bar.hidden = true; try { localStorage.setItem(KEY, String(Date.now())); } catch {} };

const errEl = $("err");
if (errEl) new MutationObserver(() => { if (errEl.textContent) errEl.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }).observe(errEl, { childList: true, characterData: true, subtree: true });

// Keep active tool chip visible in horizontal toolbar
const activeChip = document.querySelector<HTMLElement>('.chips a[aria-current="page"]');
if (activeChip) activeChip.scrollIntoView({ inline: "center", block: "nearest", behavior: "auto" });

// Re-sync theme when restored from browser back/forward cache
addEventListener("pageshow", () => { try { applyTheme(localStorage.getItem(THEME_KEY)); } catch {} });

// File-name preference, rename hint and toast events from tools
const ASK = "zehnix-pdf-askname", HINT = "zehnix-pdf-rename-hint";
const getAsk = () => { try { return localStorage.getItem(ASK) === "1"; } catch { return false; } };
const setAsk = (v: boolean) => { try { localStorage.setItem(ASK, v ? "1" : "0"); } catch {} };
const askBox = $("askname") as HTMLInputElement | null;
if (askBox) { askBox.checked = getAsk(); askBox.onchange = () => setAsk(askBox.checked); }
addEventListener("zx-toast", (e) => {
  const d = (e as CustomEvent).detail;
  toast(d.msg, d.label ? { label: d.label, fn: () => { $("toast")!.hidden = true; d.fn(); } } : undefined);
  if (d.label) setTimeout(() => { const t = $("toast"); if (t) t.hidden = true; }, 15000);
});
addEventListener("zx-saved", (e) => {
  const d = (e as CustomEvent).detail;
  let seen = false; try { seen = localStorage.getItem(HINT) === "1"; } catch {}
  if (seen || d.asked) return;
  try { localStorage.setItem(HINT, "1"); } catch {}
  dispatchEvent(new CustomEvent("zx-toast", { detail: { msg: `Saved as ${d.name}. Want to choose the file name next time?`, label: "Ask for name", fn: () => { setAsk(true); if (askBox) askBox.checked = true; } } }));
});
