const $ = (id: string) => document.getElementById(id);
let toastTimer: number | undefined;

// Theme toggle is handled synchronously by /theme.js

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
addEventListener("zx-toast", (e: any) => { if (e?.detail?.msg) toast(e.detail.msg, e.detail.label && e.detail.fn ? { label: e.detail.label, fn: e.detail.fn } : undefined); });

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

// Install prompt: show shortly after opening on non-tool pages; never show if already installed;
// tapping "Not now" hides it until the next day (24 hours).
const KEY = "zehnix-pdf-install-dismissed";
const INSTALLED_KEY = "zehnix-pdf-installed";
const standalone =
  matchMedia("(display-mode: standalone)").matches ||
  matchMedia("(display-mode: window-controls-overlay)").matches ||
  (navigator as any).standalone === true;
if (standalone) {
  navigator.storage?.persist?.();
  try { localStorage.setItem(INSTALLED_KEY, "1"); } catch {}
}
const isInstalled = () => {
  if (standalone) return true;
  try { return localStorage.getItem(INSTALLED_KEY) === "1"; } catch { return false; }
};
const dismissed = () => {
  try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < 864e5; } catch { return false; }
};
const btn = $("install") as HTMLButtonElement | null, bar = $("ibar"), yes = $("ibar-yes") as HTMLButtonElement, no = $("ibar-no") as HTMLButtonElement;
let ev: any = null;

function showBar(msg: string, canInstall: boolean) {
  if (!bar || isInstalled() || dismissed() || $("drop") || $("tool")) return;
  $("ibar-t")!.textContent = msg; yes.hidden = !canInstall; no.textContent = canInstall ? "Not now" : "Got it"; bar.hidden = false;
}
async function install() {
  if (!ev) return toast("On iPhone: tap Share, then Add to Home Screen.");
  ev.prompt();
  const choice = await ev.userChoice;
  ev = null;
  if (choice?.outcome === "accepted") {
    try { localStorage.setItem(INSTALLED_KEY, "1"); } catch {}
    if (bar) bar.hidden = true; if (btn) btn.hidden = true;
  }
}
addEventListener("beforeinstallprompt", (e) => {
  if (isInstalled()) return;
  e.preventDefault(); ev = e;
  if (btn) btn.hidden = false;
  setTimeout(() => showBar("Install Zehnix-PDF to use it offline, like an app.", true), 800);
});
addEventListener("appinstalled", () => {
  navigator.storage?.persist?.();
  try { localStorage.setItem(INSTALLED_KEY, "1"); } catch {}
  ev = null; if (bar) bar.hidden = true; if (btn) btn.hidden = true;
});
if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !isInstalled()) {
  if (btn) btn.hidden = false;
  setTimeout(() => showBar("To install: tap Share, then Add to Home Screen.", false), 800);
}
if (btn) btn.onclick = install;
yes.onclick = install;
no.onclick = () => { if (bar) bar.hidden = true; try { localStorage.setItem(KEY, String(Date.now())); } catch {} };

const errEl = $("err");
if (errEl) new MutationObserver(() => { if (errEl.textContent) errEl.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }).observe(errEl, { childList: true, characterData: true, subtree: true });

// Keep active tool chip visible in horizontal toolbar
const activeChip = document.querySelector<HTMLElement>('.chips a[aria-current="page"]');
if (activeChip) activeChip.scrollIntoView({ inline: "center", block: "nearest", behavior: "auto" });

// Sync askname checkbox across pages
const ask = $("askname") as HTMLInputElement | null;
if (ask) {
  try { ask.checked = localStorage.getItem("zehnix-pdf-askname") === "1"; } catch {}
  ask.onchange = () => { try { localStorage.setItem("zehnix-pdf-askname", ask.checked ? "1" : "0"); } catch {} };
}
