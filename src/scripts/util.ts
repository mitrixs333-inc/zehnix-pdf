export const fmt = (b: number) => (b < 1048576 ? (b / 1024).toFixed(0) + " KB" : (b / 1048576).toFixed(1) + " MB");

// Asks the person what to call the file. Returns the full file name, or null if they cancel.
export function askName(base: string, ext: string): Promise<string | null> {
  const clean = (v: string) => {
    let n = v.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim().replace(/[. ]+$/, "");
    if (ext && n.toLowerCase().endsWith("." + ext.toLowerCase())) n = n.slice(0, -(ext.length + 1)).trim();
    return (n || base || "file") + (ext ? "." + ext : "");
  };
  return new Promise((resolve) => {
    const d = document.createElement("dialog");
    if (typeof d.showModal !== "function") { const v = prompt("File name", base); return resolve(v === null ? null : clean(v)); }
    d.className = "nm-dlg"; d.setAttribute("aria-label", "Name your file");
    d.innerHTML = '<form method="dialog"><label for="nm-in">Name your file</label><div class="nm-row"><input id="nm-in" type="text" autocomplete="off" maxlength="120" /><span class="nm-ext"></span></div><div class="nm-btns"><button class="btn pri" value="ok">Save</button><button class="btn" value="cancel" formnovalidate>Cancel</button></div></form>';
    const input = d.querySelector("input")!;
    input.value = base; d.querySelector(".nm-ext")!.textContent = ext ? "." + ext : "";
    d.onclose = () => { const ok = d.returnValue === "ok"; d.remove(); resolve(ok ? clean(input.value) : null); };
    document.body.append(d); d.showModal(); input.focus(); input.select();
  });
}

// Lets the person pick the file name, then saves. Resolves false if they cancel.
export async function download(data: BlobPart, name: string, type: string): Promise<boolean> {
  const dot = name.lastIndexOf(".");
  let ask = false; try { ask = localStorage.getItem("zehnix-pdf-askname") === "1"; } catch {}
  const chosen = ask ? await askName(dot > 0 ? name.slice(0, dot) : name, dot > 0 ? name.slice(dot + 1) : "") : name;
  if (chosen === null) return false;
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: chosen });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  dispatchEvent(new CustomEvent("zx-saved", { detail: { name: chosen, asked: ask } }));
  return true;
}

// Hands a generated file off to another Zehnix-PDF tool using the same share cache.
export async function handOff(data: BlobPart, name: string, type: string, dest: string): Promise<void> {
  if (!("caches" in window)) return;
  const c = await caches.open("zehnix-pdf-share");
  for (const k of await c.keys()) await c.delete(k);
  await c.put("/shared/000", new Response(new Blob([data], { type }), { headers: { "x-name": encodeURIComponent(name), "content-type": type } }));
  location.href = dest + "?shared=1";
}

// Files received through the Android share target or tool hand-off, removed once read.
export async function takeShared(): Promise<File[]> {
  if (!location.search.includes("shared=1") || !("caches" in window)) return [];
  const c = await caches.open("zehnix-pdf-share");
  const out: File[] = [];
  for (const k of (await c.keys()).sort((a, b) => a.url.localeCompare(b.url))) {
    const r = await c.match(k);
    if (!r) continue;
    const b = await r.blob();
    out.push(new File([b], decodeURIComponent(r.headers.get("x-name") || "shared"), { type: b.type }));
    await c.delete(k);
  }
  history.replaceState(null, "", location.pathname);
  return out;
}

export function wireDrop(drop: HTMLElement, input: HTMLInputElement, onFiles: (f: File[]) => void) {
  drop.onclick = () => input.click();
  drop.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); onFiles([...(e.dataTransfer?.files ?? [])]); };
  input.onchange = () => { onFiles([...(input.files ?? [])]); input.value = ""; };
}

// Reorderable list with up/down/remove buttons (touch and keyboard friendly). Mutates `files`.
const thumbCache = new WeakMap<File, string>();
async function pdfThumb(f: File): Promise<string | null> {
  if (thumbCache.has(f)) return thumbCache.get(f)!;
  try {
    const { openPdf } = await import("./pdfjs");
    const d = await openPdf(await f.arrayBuffer()), p = await d.getPage(1);
    const vp = p.getViewport({ scale: 96 / p.getViewport({ scale: 1 }).width });
    const c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    await p.render({ canvasContext: c.getContext("2d")!, viewport: vp } as any).promise;
    const u = c.toDataURL("image/jpeg", 0.7); d.destroy(); thumbCache.set(f, u); return u;
  } catch { return null; }
}

export function renderList(ul: HTMLElement, files: File[], onChange: () => void) {
  ul.textContent = "";
  files.forEach((f, i) => {
    const li = document.createElement("li");
    const nm = Object.assign(document.createElement("span"), { className: "nm", textContent: `${i + 1}. ${f.name}` });
    const sz = Object.assign(document.createElement("span"), { className: "sz", textContent: fmt(f.size) });
    const mk = (t: string, label: string, fn: () => void, dis = false) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = t; b.disabled = dis;
      b.setAttribute("aria-label", `${label}: ${f.name}`);
      b.onclick = () => { fn(); onChange(); };
      return b;
    };
    const g = document.createElement("span");
    g.className = "grip"; g.textContent = "⠿"; g.setAttribute("aria-hidden", "true");
    g.onpointerdown = (e) => {
      e.preventDefault(); g.setPointerCapture(e.pointerId); li.classList.add("drag"); let to = i;
      g.onpointermove = (m) => {
        const el = document.elementFromPoint(m.clientX, m.clientY)?.closest("li");
        if (el && el.parentElement === ul) { to = [...ul.children].indexOf(el); ul.querySelectorAll("li").forEach((x) => x.classList.toggle("over", x === el)); }
      };
      g.onpointerup = () => { g.onpointermove = g.onpointerup = null; if (to !== i) { const [f] = files.splice(i, 1); files.splice(to, 0, f); } onChange(); };
    };
    const th = document.createElement("img");
    th.className = "lthumb"; th.alt = ""; th.hidden = true;
    if ((f.type === "application/pdf" || /\.pdf$/i.test(f.name)) && f.size < 40 * 1048576) pdfThumb(f).then((u) => { if (u) { th.src = u; th.hidden = false; } });
    li.append(g, th, nm, sz,
      mk("↑", "Move up", () => { [files[i - 1], files[i]] = [files[i], files[i - 1]]; }, i === 0),
      mk("↓", "Move down", () => { [files[i + 1], files[i]] = [files[i], files[i + 1]]; }, i === files.length - 1),
      mk("✕", "Remove", () => { files.splice(i, 1); }));
    ul.append(li);
  });
}

export const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
export const yieldUI = () => new Promise((r) => setTimeout(r));
export const isPdf = (f: File) => f.type === "application/pdf" || /\.pdf$/i.test(f.name);
export const baseName = (f: File) => f.name.replace(/\.[^.]+$/, "") || "document";
export const cap = (_mb: number) => Number.MAX_SAFE_INTEGER;
export function scrollToTool(el?: HTMLElement | null) {
  const t = el || document.getElementById("tool");
  if (!t) return;
  requestAnimationFrame(() => {
    t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  });
}
export const HANDOFF_TOOLS: [string, string][] = [
  ["/studio", "PDF Studio"],
  ["/compress", "Compress"],
  ["/sign", "Sign"],
  ["/annotate", "Annotate"],
  ["/stamp", "Numbers & Watermark"],
  ["/crop", "Crop PDF"],
  ["/organize", "Organize"],
  ["/redact", "Redact PDF"],
  ["/protect", "Protect PDF"],
  ["/unlock", "Unlock PDF"],
  ["/metadata", "Metadata"],
  ["/split", "Split"],
  ["/merge", "Merge"],
  ["/pdf-to-images", "PDF to images"],
  ["/pdf-to-text", "PDF to text"],
];
export function mountHandoff(container: HTMLElement, currentPath: string, getFile: () => Promise<{ bytes: Uint8Array | ArrayBuffer; name: string } | null>) {
  container.textContent = "";
  const lbl = document.createElement("span");
  lbl.textContent = "Edit further in:";
  const sel = document.createElement("select");
  sel.className = "chain-sel";
  sel.setAttribute("aria-label", "Open edited PDF in another tool");
  HANDOFF_TOOLS.filter(([p]) => p !== currentPath).forEach(([p, label]) => {
    const o = document.createElement("option");
    o.value = p; o.textContent = label;
    sel.append(o);
  });
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "btn sm"; btn.textContent = "Open";
  btn.onclick = async () => {
    btn.disabled = true;
    try {
      const f = await getFile();
      if (f) await handOff(f.bytes as BlobPart, f.name, "application/pdf", sel.value);
    } finally {
      btn.disabled = false;
    }
  };
  container.append(lbl, sel, btn);
}
export const mbText = (b: number) => Math.round(b / 1048576) + " MB";

// Dialog that asks for one line of text. Resolves null on cancel.
export function askText(title: string, initial = ""): Promise<string | null> {
  return new Promise((resolve) => {
    const d = document.createElement("dialog");
    d.className = "nm-dlg"; d.setAttribute("aria-label", title);
    d.innerHTML = '<form method="dialog"><label for="tx-in"></label><input id="tx-in" type="text" autocomplete="off" maxlength="300" /><div class="nm-btns"><button class="btn pri" value="ok">Save</button><button class="btn" value="cancel" formnovalidate>Cancel</button></div></form>';
    d.querySelector("label")!.textContent = title;
    const input = d.querySelector("input")!; input.value = initial; input.dir = "auto";
    d.onclose = () => { const ok = d.returnValue === "ok"; d.remove(); resolve(ok ? input.value : null); };
    document.body.append(d); d.showModal(); input.focus(); input.select();
  });
}

// Text with characters Helvetica cannot encode (Urdu, Arabic, Hindi, Chinese...) is drawn by the browser into a PNG.
export const needsImg = (s: string) => /[^\u0020-\u007e\u00a0-\u00ff]/.test(s);
export async function textPng(text: string, size: number, hex: string) {
  const px = Math.max(24, Math.round(size * 3)), font = `${px}px "Noto Nastaliq Urdu","Noto Naskh Arabic",Tahoma,"Segoe UI",system-ui,sans-serif`;
  const c = document.createElement("canvas"), ctx = c.getContext("2d")!;
  ctx.font = font;
  c.width = Math.ceil(ctx.measureText(text).width) + 12; c.height = Math.ceil(px * 1.8);
  ctx.font = font; ctx.fillStyle = hex; ctx.textBaseline = "middle"; ctx.fillText(text, 6, c.height / 2);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
  if (!blob) throw new Error("text-image");
  return { bytes: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height, k: size / px };
}
