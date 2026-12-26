import { beat, settle, quartOut } from "../utils/juice.js";

const out = "cubic-bezier(.16,1,.3,1)";
const contact = "button, .button, [data-video-tile], .home-button, .group-project__body a, .research-hero__button, .arena-roster a";
const lockTarget = "[data-topic], .tool-filter-panel__button, [data-roster-filter] button, [data-aquifer-step] button, .specimen__pulse, .view, [data-step], .arena-resident-stage button, .game-console-section button, .button, .group-project__body a";

export function mountInstrument(signal: AbortSignal) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 1180px)");
  const header = document.querySelector<HTMLElement>("#masthead")!;
  const menu = header.querySelector<HTMLButtonElement>(".menu-switch")!;
  const links = header.querySelector<HTMLElement>(".nav-links")!;
  const main = document.querySelector("main")!;
  const glint = document.createElement("span");
  glint.className = "edge-glint";
  glint.ariaHidden = "true";
  const batch = new Set<Animation>();
  const cursor = document.createElement("span");
  cursor.className = "index-cursor";
  cursor.ariaHidden = "true";
  function track(animation: Animation) {
    batch.add(animation);
    animation.onfinish = animation.oncancel = () => batch.delete(animation);
  }
  function stop() {
    batch.forEach(a => a.cancel());
    batch.clear();
    glint.remove();
    cursor.remove();
  }
  function shine(box: HTMLElement) {
    if (reduced.matches || !box.isConnected || !box.offsetWidth) return;
    if (getComputedStyle(box).position === "static") box.classList.add("effect-frame");
    box.append(glint);
    const slide = glint.animate(Array.from({length: 25}, (_, i) => ({
      backgroundPosition: (110 - 120 * quartOut(i / 24)) + "% 50%",
      opacity: Math.sin(i * Math.PI / 24),
    })), { duration: 520, delay: beat.hold });
    track(slide);
    slide.addEventListener("finish", () => glint.remove(), { once: true });
  }
  function impulse(node: HTMLElement, strong: boolean) {
    const frames = Array.from({ length: 36 }, (_, i) => {
      const t = Math.max(0, i * 17 - (strong ? beat.hold : 0));
      const d = i === 35 ? 0 : 1 - settle(t / 1000);
      return { scale: String(1 - (strong ? .046 : .023) * d) };
    });
    track(node.animate(frames, { duration: 595 }));
    if (strong) {
      track(node.animate([
        { boxShadow: "inset 0 0 0 2px rgb(118 213 244 / .85)" },
        { boxShadow: "inset 0 0 0 1px rgb(118 213 244 / 0)" }
      ], { duration: beat.flash + beat.hold, delay: beat.hold, fill: "backwards", easing: out }));
    }
  }
  // The sheet covers the page, so everything behind it leaves the tab order while it is open.
  const behind = [main, document.querySelector<HTMLElement>(".site-footer"), document.querySelector<HTMLElement>(".skip-main")];
  function menuState(open: boolean) {
    if (open === header.hasAttribute("data-open")) return;
    menu.setAttribute("aria-expanded", String(open));
    header.toggleAttribute("data-open", open);
    behind.forEach(el => el?.toggleAttribute("inert", open));
    if (open) links.scrollTop = 0;
  }
  header.dataset.ready = "";
  menu.addEventListener("click", () => menuState(!header.hasAttribute("data-open")), {signal});
  narrow.addEventListener("change", () => menuState(false), {signal});
  links.addEventListener("click", e => {
    if (e.target instanceof Element && e.target.closest("a")) menuState(false);
  }, {signal});
  signal.addEventListener("abort", () => menuState(false), {once:true});
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && header.hasAttribute("data-open")) {
      menuState(false);
      menu.focus();
    }
    // "/" goes to the search field of this page, or to the search page.
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    const at = e.target as HTMLElement;
    if (at.isContentEditable || at.matches("input,textarea,select") || document.querySelector("dialog[open]")) return;
    e.preventDefault();
    const field = main.querySelector<HTMLInputElement>("input[data-shortcut]");
    if (!field) return header.querySelector<HTMLAnchorElement>("[data-search-link]")!.click();
    field.focus({preventScroll: true});
    field.select();
    field.scrollIntoView({block: "center", behavior: reduced.matches ? "instant" : "smooth"});
  }, {signal});
  const settleHeader = () => header.toggleAttribute("data-scrolled", scrollY > 24);
  addEventListener("scroll", settleHeader, {passive: true, signal});
  settleHeader();

  main.addEventListener("click", e => {
    if (reduced.matches || !(e.target instanceof Element)) return;
    const el = e.target.closest<HTMLElement>(contact);
    if (!el || el.matches(":disabled,.expand") || el.closest("[data-sci],.study-switch")) return;
    stop();
    const strong = el.matches(lockTarget);
    impulse(el, strong);
    const group = el.closest(".topics, [role=group], .tool-filter-panel, .filters");
    const previous = group?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (previous && previous !== el && el.hasAttribute("aria-pressed")) {
      const old = previous.getBoundingClientRect(), next = el.getBoundingClientRect();
      if (Math.abs(old.y - next.y) < 5) {
        if (getComputedStyle(el).position === "static") el.classList.add("effect-frame");
        el.append(cursor);
        const shift = cursor.animate(Array.from({length:31},(_,i) => {
          const d = i === 30 ? 0 : 1 - settle(i / 60);
          return {transform: `translateX(${(old.x-next.x)*d}px) scaleX(${1+(old.width/next.width-1)*d})`};
        }), {duration:500,delay:beat.hold,fill:"backwards"});
        track(shift);
        shift.addEventListener("finish", () => cursor.remove(), {once:true});
      }
    }
    if (strong && !el.closest("#research-wall")) shine(el.closest<HTMLElement>(".group-project, .zh-section, .arena-board") ?? el);
  }, {signal,capture:true});
  main.addEventListener("instrument-lock", e => {
    if (e.target instanceof HTMLElement && !reduced.matches) {
      stop();
      shine(e.target);
    }
  }, {signal});
  main.addEventListener("pointerover", e => {
    if (e.pointerType !== "mouse" || reduced.matches || !(e.target instanceof Element) || batch.size) return;
    const card = e.target.closest<HTMLElement>(".group-project, .home-program, .zh-card, .collaboration-mode, [data-film-card], .arena-character-card");
    if (card && !card.contains(e.relatedTarget as Node)) shine(card);
  }, {signal});
  const roster = main.querySelector<HTMLElement>("[data-roster-filter]");
  if (roster) {
    const query = roster.querySelector("input")!;
    const buttons = [...roster.querySelectorAll("button")];
    const cards = [...main.querySelectorAll<HTMLElement>("[data-character]")];
    const text = cards.map(c => c.textContent?.toLocaleLowerCase() ?? "");
    let mode = "all";
    const refresh = () => {
      let count = 0;
      const search = query.value.trim().toLocaleLowerCase();
      cards.forEach((card, i) => {
        const group = card.classList.contains("is-new") ? "new" : "resident";
        card.hidden = (mode !== "all" && group !== mode) || !text[i].includes(search);
        if (!card.hidden) count++;
      });
      roster.querySelector("output")!.textContent = count ? count + " / " + cards.length : "無符合的角色";
    };
    for (const button of buttons) button.addEventListener("click", () => {
      mode = button.value;
      buttons.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
      refresh();
    }, { signal });
    query.addEventListener("input", refresh, {signal});
    roster.hidden = false;
    refresh();
  }
  reduced.addEventListener("change", stop, {signal});
  signal.addEventListener("abort", stop, {once:true});
}
