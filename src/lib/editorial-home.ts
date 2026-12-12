import { stageInView } from "./utils/stage-visibility";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import {
  beat,
  pauseAt,
  snap,
  lock,
  ring,
  createTransport,
} from "../utils/juice.js";
import { mountTactileUI } from "./tactile-ui";
import { mountCinema } from "./home-cinema";

function mountStudy(
  root: HTMLElement,
  reduced: MediaQueryList,
  signal: AbortSignal,
) {
  const steps = [...root.querySelectorAll<HTMLElement>("[data-aquifer-step]")];
  const figure = root.querySelector<HTMLElement>(".aquifer-plot")!;
  const layers = [...figure.querySelectorAll<SVGGElement>("[data-plot-layer]")];
  const focus = figure.querySelector<SVGGElement>(".plot-focus")!;
  const scan = figure.querySelector<SVGPathElement>(".plot-scan")!;
  const crossSection = figure.querySelector<SVGPathElement>(".mini-head")!;
  const shock = focus.querySelector(".plot-shock");
  const transport = createTransport();
  let handover = 0,
    switchTime = -Infinity;
  const targets = [
    [190, 57],
    [272, 181],
    [368, 226],
    [475, 254],
  ];
  let plotVisible = false;
  let active = -1,
    frame = 0,
    scrollFrame = 0,
    position = [...targets[0]],
    depth = 0;

  function activate(index: number, force = false) {
    if (index === active && !force) return;
    const initial = active === -1;
    active = index;
    steps.forEach((step, i) => {
      step.toggleAttribute("data-active", i === index);
      step
        .querySelector("button")!
        .setAttribute("aria-pressed", String(i === index));
    });
    figure.dataset.stage = String(index);
    figure.querySelector("[data-step-index]")!.textContent =
      "0" + (index + 1) + " / 04";
    figure.querySelector("[data-step-name]")!.textContent =
      steps[index].querySelector("strong")!.textContent;
    cancelAnimationFrame(frame);
    const from = [...position],
      fromDepth = depth;
    const began = performance.now();
    switchTime = began;
    function paint(now: number) {
      const elapsed = now - began;
      const staticPose = initial || !plotVisible || reduced.matches;
      const ms = staticPose ? 1000 : pauseAt(elapsed, 48);
      const u = lock((ms - 48) / 290);
      position = from.map((n, i) => n + (targets[index][i] - n) * u);
      depth = fromDepth + ([3, 22, 18, 20][index] - fromDepth) * u;
      focus.setAttribute(
        "transform",
        `translate(${position[0]} ${position[1]})`,
      );
      crossSection.setAttribute(
        "d",
        `M60 13C246 13 259 13 295 ${13 + depth}C331 13 344 13 530 13`,
      );
      ring(shock, staticPose ? -1 : elapsed - 48, 8);
      if (ms >= 48) {
        layers.forEach((layer, i) =>
          layer.toggleAttribute("data-visible", i <= index),
        );
        figure.style.setProperty(
          "--reveal",
          100 * (1 - snap((ms - 48) / 245)) + "%",
        );
      }
      figure.style.setProperty(
        "--glint",
        String(
          staticPose
            ? 0
            : elapsed < 48
              ? 0
              : 1 - snap((elapsed - 48) / beat.flash),
        ),
      );
      scan.setAttribute(
        "transform",
        `translate(${468 * snap((ms - 48) / 270)} 0)`,
      );
      scan.style.opacity = String(
        staticPose ? 0 : 1 - snap(Math.max(0, ms - 48) / 270),
      );
      if (!staticPose && elapsed < 48 + beat.hold + 300)
        frame = requestAnimationFrame(paint);
    }
    paint(began);
  }
  function select(index: number) {
    if (index === active && !handover) return;
    transport.move(
      reduced.matches ? 0 : switchTime + beat.formation - performance.now(),
      () => activate(index),
    );
    cancelAnimationFrame(handover);
    handover = requestAnimationFrame(() => {
      handover = 0;
      transport.flush();
    });
  }
  const plotObserver = new IntersectionObserver(([entry]) => {
    plotVisible = entry.isIntersecting;
    if (!plotVisible && active >= 0) activate(active, true);
  });
  plotObserver.observe(figure);
  let manual = false;
  const readScroll = () => {
    scrollFrame = 0;
    if (manual) return;
    let index = 0;
    steps.forEach((step, i) => {
      if (step.getBoundingClientRect().top < innerHeight * 0.48) index = i;
    });
    select(index);
  };
  const queue = () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(readScroll);
  };
  steps.forEach((step, i) =>
    step.querySelector("button")!.addEventListener(
      "click",
      () => {
        manual = true;
        select(i);
      },
      { signal },
    ),
  );
  // Focus can scroll a button into view after keyboard activation. Keep that
  // selection until the reader starts a separate scrolling gesture.
  const resume = () => {
    manual = false;
  };
  addEventListener("wheel", resume, { passive: true, signal });
  addEventListener("touchmove", resume, { passive: true, signal });
  addEventListener("pointerdown", resume, { passive: true, signal });
  addEventListener(
    "keydown",
    (e) => {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          "Tab",
        ].includes(e.key)
      )
        resume();
    },
    { signal },
  );
  addEventListener("scroll", queue, { passive: true, signal });
  addEventListener("resize", queue, { signal });
  reduced.addEventListener("change", () => activate(active, true), { signal });
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(frame);
      plotObserver.disconnect();
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(handover);
      transport.cancel();
    },
    { once: true },
  );
  readScroll();
}

let dispose: (() => void) | undefined;
export function mountEditorialHome() {
  const root = document.querySelector<HTMLElement>(".research-home");
  if (!root || dispose) return;
  const controller = new AbortController(),
    { signal } = controller;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const stage = root.querySelector<HTMLElement>("[data-diorama]")!;
  let inView = false;
  let scene: AbortController | undefined, lenis: Lenis | undefined;
  const intro = stage.querySelector<HTMLVideoElement>(".specimen__intro")!;
  const back=stage.querySelector<HTMLButtonElement>(".film-back")!;
  const toggles=[...root.querySelectorAll<HTMLButtonElement>("[data-film-toggle]")];
  const films=[...root.querySelectorAll<HTMLButtonElement>("[data-film]")];
  const visible=new Set<HTMLElement>();
  const cinema=root.querySelector<HTMLDialogElement>(".cinema-dialog")!;
  let paused=false, staticOnly=false, requested=false;
  let selected=films[0];
  const blocked=()=>paused||document.hidden||reduced.matches||cinema.open;
  const play=(v:HTMLVideoElement)=>{
    if(!v.getAttribute("src"))v.src=v.canPlayType('video/webm; codecs="vp9"')?v.dataset.src!:v.dataset.mp4!;
    if(v.paused)void v.play().catch(()=>{if(v===intro)delete stage.dataset.intro});
  };
  const reset=(v:HTMLVideoElement)=>{
    v.pause();
    if(v.hasAttribute("src")){ v.removeAttribute("src"); v.load(); }
  };
  const description=root.querySelector<HTMLElement>(".mineral-caption")!;
  const syncCards=()=>{
    const active=visible.has(selected)?selected:films.find(card=>visible.has(card));
    const caption=(active??selected).dataset.caption!;
    if(description.textContent!==caption)description.textContent=caption;
    for(const card of films){
      const v=card.querySelector("video")!;
      const on=active===card;
      if(card.getAttribute("aria-pressed")!==String(on||(!active&&selected===card)))card.setAttribute("aria-pressed",String(on||(!active&&selected===card)));
      if(reduced.matches)reset(v);
      else if(on&&!blocked()&&!inView)play(v);
      else v.pause();
    }
  };
  const cards=new IntersectionObserver(entries=>{
    for(const e of entries){
      const target=e.target as HTMLElement;
      if(e.isIntersecting&&e.intersectionRatio>.12)visible.add(target);
      else visible.delete(target);
    }
    syncCards();
  },{threshold:[0,.12,.5]});
  for(const card of films){
    cards.observe(card);
    const choose=()=>{selected=card;syncCards()};
    for(const type of ["click","focus"])card.addEventListener(type,choose,{signal});
    card.addEventListener("pointerenter",()=>{if(fine.matches)choose()},{signal});
  }
  const startIntro=()=>{
    if(inView&&!blocked()&&!scene&&!requested)play(intro);
    else intro.pause();
  };
  intro.addEventListener("playing",()=>{if(!blocked()&&!scene)stage.dataset.intro=""},{signal});
  const leaveModel=()=>{
    scene?.abort();scene=undefined;requested=false;back.hidden=true;
    delete stage.dataset.ready;
    startIntro();
  };
  back.addEventListener("click",leaveModel,{signal});
  const loadStage = () => {
    requested = true;
    if (!inView || !stageInView(stage) || blocked() || staticOnly || scene || signal.aborted) return;
    const instance = new AbortController();
    scene = instance;
    void import("./aquifer-diorama")
      .then(({ mountDiorama }) => {
        if (instance.signal.aborted) return;
        if (!stageInView(stage)) {
          scene = undefined;
          instance.abort();
          return;
        }
        mountDiorama(stage, instance.signal);
        back.hidden=false;
        intro.pause();
        delete stage.dataset.intro;
      })
      .catch(() => {
        if (instance.signal.aborted) return;
        staticOnly = true;
        leaveModel();
        delete stage.dataset.ready;
        delete stage.dataset.intro;
        delete stage.dataset.interactive;
        instance.abort();
      });
  };
  stage.querySelector(".specimen__pulse")!.addEventListener("click",()=>{
    if(paused)toggles[0].click();
    loadStage();
  },{signal});
  const syncVisibility = () => {
    syncCards();
    if (inView && !blocked()) {
      startIntro();
      if (requested) loadStage();
    } else intro.pause();
  };
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncVisibility();
  });
  observer.observe(stage);
  document.addEventListener("visibilitychange", syncVisibility, { signal });
  const modals=new MutationObserver(syncVisibility);
  modals.observe(cinema,{attributes:true,attributeFilter:["open"]});
  const preferences = () => {
    lenis?.destroy();
    lenis = undefined;
    if (!reduced.matches && fine.matches)
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.16,
        anchors: { offset: -88 },
      });
    if (reduced.matches) {
      leaveModel();
      reset(intro);
      delete stage.dataset.intro;
      delete stage.dataset.interactive;
      syncCards();
    } else if (!staticOnly) {
      stage.dataset.interactive = "";
      syncVisibility();
    }
  };
  preferences();
  reduced.addEventListener("change", preferences, { signal });
  fine.addEventListener("change", preferences, { signal });
  mountStudy(root, reduced, signal);
  mountCinema(root, signal);
  mountTactileUI(root, reduced, signal);
  const exchange = root.querySelector<HTMLElement>("[data-exchange]")!;
  let gallery: AbortController | undefined,
    near = false;
  const syncExchange = () => {
    if (reduced.matches||paused) {
      gallery?.abort();
      gallery = undefined;
      return;
    }
    if (!near || gallery) return;
    const job = new AbortController();
    gallery = job;
    void import("./pr30/campus-exchange.js")
      .then(({ mountExchange }) => {
        if (!job.signal.aborted) return mountExchange(exchange, job.signal);
      })
      .catch(() => job.abort());
  };
  const exchangeObserver = new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting;
    syncExchange();
  });
  exchangeObserver.observe(exchange);
  for(const button of toggles){
    button.hidden=false;
    button.addEventListener("click",()=>{
      paused=!paused;
      for(const el of toggles){
        el.textContent=paused?"Resume previews":"Pause previews";
        el.toggleAttribute("data-stopped",paused);
      }
      if(paused)leaveModel();
      syncVisibility();syncExchange();
    },{signal});
  }
  reduced.addEventListener("change", syncExchange, { signal });
  dispose = () => {
    observer.disconnect();
    exchangeObserver.disconnect();cards.disconnect();modals.disconnect();
    for(const card of films)reset(card.querySelector("video")!);
    gallery?.abort();
    intro.pause();
    intro.removeAttribute("src");
    intro.load();
    scene?.abort();
    controller.abort();
    lenis?.destroy();
    dispose = undefined;
  };
}
document.addEventListener("astro:before-swap", (event) => {
  // Rapid Back navigation may skip the visual transition after the DOM swap.
  void event.viewTransition.ready?.catch((error: Error) => {
    if (error.name !== "AbortError") console.error(error);
  });
  dispose?.();
});
