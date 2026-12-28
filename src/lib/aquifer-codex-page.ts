// Behaviour of /aquifer-wars-codex/ and its English page. Without it the page still shows the first school and all briefings.
// What it writes is in the language of the page, in the data attributes of the root.

let mounted: { root: HTMLElement; stop: AbortController } | null = null;

export function mountCodex(): void {
  const root = document.querySelector<HTMLElement>("[data-cx]");
  if (!root) { mounted?.stop.abort(); mounted = null; return; }
  if (mounted?.root === root) return;
  mounted?.stop.abort();
  const stop = new AbortController(), { signal } = stop;
  mounted = { root, stop };
  document.addEventListener("astro:before-swap", () => { stop.abort(); mounted = null; }, { once: true, signal });

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const all = <T extends HTMLElement>(q: string, from: ParentNode = root) => [...from.querySelectorAll<T>(q)];
  const one = <T extends HTMLElement>(q: string, from: ParentNode = root) => from.querySelector<T>(q)!;
  /** The dossier is written into the address of the present entry, so "back" from a paper returns to it. */
  const address = (hash: string) => history.replaceState(history.state, "", hash ? `#${hash}` : location.pathname + location.search);

  root.dataset.ready = "";
  const seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add("is-in"); seen.unobserve(e.target); } }, { rootMargin: "0px 0px -12% 0px" });
  all("[data-cx-in]").forEach((el) => seen.observe(el));
  signal.addEventListener("abort", () => seen.disconnect());

  const dialog = one<HTMLDialogElement>("[data-cx-dialog]"), page = one("[data-cx-page]", dialog);
  // ---- schools ----------------------------------------------------------------------------------
  const codex = one("[data-cx-codex]"), tabs = all<HTMLButtonElement>("[role=tab]"), panels = all("[data-cx-panel]");
  const bar = one("[data-cx-tabs]");
  let swap = 0;
  /** `soft`: the words of the old school leave before those of the new one come. */
  const show = (faction: string, { focus = false, soft = false } = {}) => {
    const tab = tabs.find((t) => t.dataset.faction === faction);
    if (!tab) return;
    if (focus) tab.focus({ preventScroll: true });
    if (codex.dataset.faction === faction) return;
    const from = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true"), to = tabs.indexOf(tab);
    // Deep in a long panel the start of the new one would be out of sight.
    const top = one(".cx-panels").getBoundingClientRect().top + scrollY - bar.getBoundingClientRect().bottom;
    for (const t of tabs) { const on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; }
    codex.dataset.faction = faction;
    codex.style.setProperty("--way", to > from ? "1" : "-1");
    clearTimeout(swap);
    const turn = () => {
      for (const p of panels) { p.hidden = p.dataset.faction !== faction; p.classList.remove("is-old"); p.classList.toggle("is-new", !p.hidden); }
      if (scrollY > top) scrollTo({ top, behavior: "instant" });
    };
    if (soft && !calm.matches && scrollY <= top) { panels.forEach((p) => p.classList.toggle("is-old", !p.hidden)); swap = window.setTimeout(turn, 90); } else turn();
    tab.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
  };
  bar.addEventListener("click", (e) => {
    const tab = (e.target as Element).closest<HTMLElement>("[role=tab]");
    if (tab) { show(tab.dataset.faction!, { soft: true }); address(tab.dataset.faction!); }
  }, { signal });
  // The banner of the leaders leads to the same schools.
  one("[data-cx-leaders]").addEventListener("click", (e) => {
    const lead = (e.target as Element).closest<HTMLElement>("[data-cx-lead]");
    if (!lead) return;
    e.preventDefault();
    show(lead.dataset.cxLead!, { focus: true });
    address(lead.dataset.cxLead!);
    scrollTo({ top: one(".cx-panels").getBoundingClientRect().top + scrollY - bar.offsetHeight - one(".site-header", document.documentElement).offsetHeight, behavior: calm.matches ? "instant" : "smooth" });
  }, { signal });
  bar.addEventListener("keydown", (e) => {
    const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
    const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
    if (n === null) return;
    e.preventDefault();
    const f = tabs[(n + tabs.length) % tabs.length].dataset.faction!;
    show(f, { focus: true, soft: true });
    address(f);
  }, { signal });

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) for (const card of all("[data-cx-tilt]")) {
    let frame = 0;
    card.addEventListener("pointermove", (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--px", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--py", `${(y * 100).toFixed(1)}%`);
        if (!calm.matches) { card.style.setProperty("--ry", `${((x - 0.5) * 7).toFixed(2)}deg`); card.style.setProperty("--rx", `${((0.5 - y) * 5).toFixed(2)}deg`); }
      });
    }, { signal });
    card.addEventListener("pointerleave", () => { cancelAnimationFrame(frame); card.style.removeProperty("--rx"); card.style.removeProperty("--ry"); }, { signal });
  }

  // Without a pointer that hovers, a card turns to its machine while it stands in the middle of the screen.
  if (matchMedia("(hover: none)").matches) {
    const middle = new IntersectionObserver((list) => { for (const e of list) e.target.classList.toggle("is-near", e.isIntersecting); }, { rootMargin: "-46% 0px -46% 0px" });
    all(".cx-unit, .cx-plan").forEach((c) => middle.observe(c));
    signal.addEventListener("abort", () => middle.disconnect());
  }

  // ---- recordings -------------------------------------------------------------------------------
  let sound: HTMLAudioElement | null = null, speaker: HTMLElement | null = null;
  const hush = () => { sound?.pause(); sound = null; if (speaker) { delete speaker.dataset.on; speaker.querySelector("span")!.textContent = root.dataset.listen!; } speaker = null; };
  const speak = (button: HTMLElement) => {
    const same = button === speaker;
    hush();
    if (same) return;
    const mine = new Audio(button.dataset.cxVoice), label = button.querySelector("span")!;
    sound = mine; speaker = button; button.dataset.on = ""; label.textContent = root.dataset.stop!;
    mine.addEventListener("ended", hush, { once: true });
    mine.play().catch(() => { if (sound !== mine) return; hush(); label.textContent = root.dataset.mute!; });
  };
  signal.addEventListener("abort", hush);

  // ---- dossiers ---------------------------------------------------------------------------------
  const files = all<HTMLTemplateElement>("[data-cx-file]"), order = files.map((f) => f.dataset.cxFile!);
  let current = "", opener: HTMLElement | null = null, sweep = 0;
  const cut = (value: number) => {
    const scan = page.querySelector<HTMLElement>("[data-cx-scan]");
    if (!scan) return;
    scan.style.setProperty("--cut-at", `${value.toFixed(2)}%`);
    scan.toggleAttribute("data-end", value <= 0 || value >= 100);
    scan.querySelector<HTMLInputElement>("[data-cx-cut]")!.value = String(value);
    for (const b of all("[data-cx-to]", scan)) b.setAttribute("aria-pressed", String(Number(b.dataset.cxTo) === Math.round(value)));
  };
  const glide = (from: number, to: number, ms: number, wait = 0) => {
    cancelAnimationFrame(sweep);
    if (calm.matches) { cut(to); return; }
    cut(from);
    const start = performance.now() + wait;
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - start) / ms)), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      cut(from + (to - from) * e);
      if (k < 1) sweep = requestAnimationFrame(step);
    };
    sweep = requestAnimationFrame(step);
  };
  /** The pictures stay beside the text. Where they are taller than the window they scroll first, and stay with their lower edge in sight. */
  const settle = () => { const see = page.querySelector<HTMLElement>(".cx-file__see"); if (see) see.style.top = `${Math.min(0, page.clientHeight - see.offsetHeight)}px`; };
  addEventListener("resize", settle, { passive: true, signal });
  const plate = (at: number) => files[(at + files.length) % files.length].content.querySelector<HTMLImageElement>(".cx-scan__render, .cx-film > img")!.getAttribute("src")!;
  const fetchPlate = (src: string) => Object.assign(new Image(), { src }).decode().catch(() => {});
  const open = (id: string, from: HTMLElement | null = null) => {
    const file = files.find((f) => f.dataset.cxFile === id);
    if (!file) return false;
    hush();
    cancelAnimationFrame(sweep);
    current = id;
    const fresh = !dialog.open;
    page.replaceChildren(file.content.cloneNode(true));
    for (const b of all("[data-cx-step]", dialog)) one("[data-cx-name]", b).textContent = files[(order.indexOf(id) + Number(b.dataset.cxStep) + order.length) % order.length].dataset.name!;
    const faction = one("[data-faction]", page).dataset.faction!;
    dialog.dataset.faction = faction;
    show(faction);
    page.scrollTop = 0;
    page.classList.remove("is-new");
    void page.offsetWidth;
    page.classList.add("is-new");
    if (!dialog.open) {
      opener = from;
      document.documentElement.style.setProperty("--cx-gutter", `${innerWidth - document.documentElement.clientWidth}px`);
      document.documentElement.classList.add("cx-locked");
      dialog.showModal();
    }
    // The drawing is there first; the picture is wiped over it once it has arrived.
    const render = page.querySelector<HTMLImageElement>(".cx-scan__render");
    if (render) {
      if (fresh) { cut(0); render.decode().catch(() => {}).then(() => { if (current === id && dialog.open) glide(0, 100, 1150, 260); }); } else cut(100);
    }
    // The neighbours, for whoever leafs through the files.
    const at = order.indexOf(id);
    setTimeout(() => { if (current === id) for (const by of [1, -1]) void fetchPlate(plate(at + by)); }, 700);
    settle();
    one("#cx-file-title", page).focus({ preventScroll: true });
    address(id);
    return true;
  };
  let turning = 0;
  /** From one file to another: the old one fades, the picture of the new one is there before it shows. */
  const leaf = async (id: string) => {
    const mine = ++turning;
    if (!calm.matches) {
      page.classList.add("is-leaving");
      await Promise.all([new Promise((r) => setTimeout(r, 110)), Promise.race([fetchPlate(plate(order.indexOf(id))), new Promise((r) => setTimeout(r, 450))])]);
      if (mine !== turning) return;
      page.classList.remove("is-leaving");
    }
    if (dialog.open) open(id);
  };
  let target = "";
  const step = (by: number) => { const from = page.classList.contains("is-leaving") ? target : current; target = order[(order.indexOf(from) + by + order.length) % order.length]; void leaf(target); };
  dialog.addEventListener("close", () => {
    turning++;
    page.classList.remove("is-leaving");
    cancelAnimationFrame(sweep);
    hush();
    document.documentElement.classList.remove("cx-locked");
    address(codex.dataset.faction!);
    // Whoever came by the arrows returns to the card of the file read last.
    (root.querySelector<HTMLElement>(`[data-cx-open="${current}"]`) ?? opener)?.focus({ preventScroll: false });
    current = "";
    // Empty it once it has faded out.
    setTimeout(() => { if (!dialog.open) page.replaceChildren(); }, 300);
  }, { signal });
  dialog.addEventListener("click", (e) => {
    const t = e.target as Element;
    if (t === dialog || t.closest("[data-cx-close]")) { dialog.close(); return; }
    const by = t.closest<HTMLElement>("[data-cx-step]");
    if (by) { step(Number(by.dataset.cxStep)); return; }
    const turn = t.closest<HTMLElement>("[data-cx-turn]");
    if (turn) { e.preventDefault(); void leaf(turn.dataset.cxTurn!); return; }
    const to = t.closest<HTMLElement>("[data-cx-to]");
    if (to) { glide(parseFloat(one("[data-cx-scan]", page).style.getPropertyValue("--cut-at")), Number(to.dataset.cxTo), 700); return; }
    const voice = t.closest<HTMLElement>("[data-cx-voice]");
    if (voice) speak(voice);
  }, { signal });
  dialog.addEventListener("input", (e) => { const r = e.target as HTMLInputElement; if (r.matches("[data-cx-cut]")) { cancelAnimationFrame(sweep); cut(Number(r.value)); } }, { signal });
  dialog.addEventListener("keydown", (e) => {
    if ((e.target as Element).matches("input")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); }
  }, { signal });
  root.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const card = (e.target as Element).closest<HTMLElement>("[data-cx-open]");
    if (card && open(card.dataset.cxOpen!, card)) e.preventDefault();
  }, { signal });

  // ---- chronicle --------------------------------------------------------------------------------
  // Plain <details>, so nothing is given away before this script runs, or without it. Here they only learn to move.
  const seals = all<HTMLDetailsElement>("[data-cx-seal]"), every = one<HTMLButtonElement>("[data-cx-all]"), status = one("[data-cx-status]");
  const isOpen = (s: HTMLElement) => s.classList.contains("is-open"), timers = new Map<HTMLElement, number>();
  const fold = (seal: HTMLDetailsElement, on: boolean, still = calm.matches) => {
    clearTimeout(timers.get(seal));
    timers.delete(seal);
    if (on) { seal.open = true; if (!still) void seal.offsetHeight; }
    else if (still) seal.open = false;
    else timers.set(seal, window.setTimeout(() => { seal.open = false; }, 620));
    seal.classList.toggle("is-open", on);
    seal.closest("[data-cx-chapter]")!.classList.toggle("is-open", on);
  };
  const tally = () => every.setAttribute("aria-pressed", String(seals.every(isOpen)));
  seals.forEach((s) => {
    fold(s, s.open, true);
    one("summary", s).addEventListener("click", (e) => { e.preventDefault(); fold(s, !isOpen(s)); tally(); }, { signal });
    // The search of the browser may open one by itself.
    s.addEventListener("toggle", () => { if (s.open && !isOpen(s) && !timers.has(s)) { fold(s, true, true); tally(); } if (!s.open) timers.delete(s); }, { signal });
  });
  const chronicle = one("[data-cx-chronicle]"), chapters = all("[data-cx-chapter]"), jumps = all<HTMLAnchorElement>("[data-cx-goto]"), rail = one("[data-cx-line]");
  every.addEventListener("click", () => {
    const on = every.getAttribute("aria-pressed") !== "true";
    // Keep the chapter that is being read where it is, although everything above it changes height.
    const read = chapters.findLast((c) => c.getBoundingClientRect().top < innerHeight * 0.4), before = read?.getBoundingClientRect().top;
    chronicle.classList.add("is-instant");
    seals.forEach((s) => fold(s, on, true));
    if (read && before !== undefined) scrollBy({ top: read.getBoundingClientRect().top - before, behavior: "instant" });
    requestAnimationFrame(() => requestAnimationFrame(() => chronicle.classList.remove("is-instant")));
    tally();
    status.textContent = on ? root.dataset.opened! : root.dataset.sealed!;
  }, { signal });
  let waiting = false;
  const track = () => {
    waiting = false;
    bar.classList.toggle("is-stuck", bar.getBoundingClientRect().top <= parseFloat(getComputedStyle(bar).top) + 0.5);
    const line = innerHeight * 0.45, r = rail.getBoundingClientRect();
    rail.style.setProperty("--read", String(Math.min(1, Math.max(0, (line - r.top) / r.height)).toFixed(4)));
    const at = chapters.findLastIndex((c) => c.getBoundingClientRect().top < line);
    chapters.forEach((c, i) => c.classList.toggle("is-past", i <= at));
    jumps.forEach((j, i) => { if (i === at) j.setAttribute("aria-current", "true"); else j.removeAttribute("aria-current"); });
  };
  addEventListener("scroll", () => { if (!waiting) { waiting = true; requestAnimationFrame(track); } }, { passive: true, signal });
  addEventListener("resize", track, { passive: true, signal });
  track();

  // ---- hero -------------------------------------------------------------------------------------
  const canvas = one<HTMLCanvasElement>("[data-cx-motes]");
  if (!calm.matches) motes(canvas, signal);

  // ---- address ----------------------------------------------------------------------------------
  const arrive = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (order.includes(id)) { if (current !== id) { if (!dialog.open) one("#codex").scrollIntoView({ behavior: "instant" }); open(id); } return; }
    if (tabs.some((t) => t.dataset.faction === id)) { show(id); one("#codex").scrollIntoView({ behavior: "instant" }); }
  };
  addEventListener("hashchange", arrive, { signal });
  arrive();
}

/** Droplets that rise beside the shaft of light. */
function motes(canvas: HTMLCanvasElement, signal: AbortSignal): void {
  const g = canvas.getContext("2d");
  if (!g) return;
  let w = 0, h = 0, frame = 0, last = 0, visible = false;
  const size = () => { const k = Math.min(devicePixelRatio, 1.5); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * k; canvas.height = h * k; g.setTransform(k, 0, 0, k, 0, 0); };
  const list = Array.from({ length: innerWidth < 740 ? 34 : 72 }, () => ({ x: (Math.random() + Math.random() + Math.random()) / 3, y: Math.random(), z: 0.3 + Math.random() * 0.7, p: Math.random() * 6.28 }));
  const draw = (t: number) => {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    g.clearRect(0, 0, w, h);
    for (const m of list) {
      m.y -= dt * 0.028 * m.z;
      if (m.y < -0.03) { m.y = 1.02; m.x = (Math.random() + Math.random() + Math.random()) / 3; }
      const near = 1 - Math.min(1, Math.abs(m.x - 0.5) * 2.6), a = (0.12 + near * 0.6) * m.z * (0.65 + 0.35 * Math.sin(t / 900 + m.p)) * Math.min(1, m.y * 6);
      g.fillStyle = `rgba(196,236,248,${Math.max(0, a).toFixed(3)})`;
      g.beginPath();
      g.arc(m.x * w + Math.sin(t / 2600 + m.p) * 9, m.y * h, 0.5 + m.z * 1.25, 0, 6.29);
      g.fill();
    }
  };
  const run = () => { cancelAnimationFrame(frame); if (visible && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(draw); } };
  const eye = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
  eye.observe(canvas);
  size();
  addEventListener("resize", size, { passive: true, signal });
  document.addEventListener("visibilitychange", run, { signal });
  signal.addEventListener("abort", () => { cancelAnimationFrame(frame); eye.disconnect(); });
}
