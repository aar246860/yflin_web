import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { toBibTeX } from "../src/lib/bibtex.ts";

const papers = JSON.parse(readFileSync("src/data/publications.generated.json", "utf8"));
const withoutDoi = JSON.parse(readFileSync("src/data/publicationsWithoutDoi.json", "utf8"));
const total = papers.length + withoutDoi.length;
const films = JSON.parse(readFileSync("src/data/publicationFilms.generated.json", "utf8"));
const directory = "publications/";
const rows = ".publication-record";

test("BibTeX has a unique legal key and populated fields for every paper", () => {
  const keys = new Set();
  expect(papers).toHaveLength(52);
  expect(total).toBe(54);
  for (const paper of papers) {
    const text = toBibTeX(paper);
    const key = text.match(/^@article\{([\w-]+),/)[1];
    expect(key).toBe(paper.id);
    expect(keys.has(key)).toBe(false);
    keys.add(key);
    expect(text).toMatch(/^@article\{[\w-]+,\n(  \w+ = \{.+\},?\n)+\}$/);
    expect(text).not.toMatch(/undefined|null|= \{\}|[*∗]/);
    expect(text).toContain("doi = {" + paper.doi + "}");
    expect(text).toContain("url = {" + paper.publicRecord + "}");
    expect(text).toContain("year = {" + paper.year + "}");
    const authorList = paper.authors.replace(/[*∗]/g, "").split(/,\s*/).join(" and ");
    expect(text).toContain("author = {" + authorList + "}");
    expect(text.includes("volume =")).toBe(Boolean(paper.volume));
    expect(text.includes("number =")).toBe(Boolean(paper.issue));
    expect(text.includes("pages =")).toBe(Boolean(paper.pages));
    expect(text.includes("eid =")).toBe(Boolean(paper.articleNumber));
  }
});

test("directory and gallery render the original citation for each paper", async ({ page }) => {
  await page.goto(directory);
  const entries = await page.locator(rows + " pre").allTextContents();
  expect(entries.sort()).toEqual(papers.map(toBibTeX).sort());
  for (const text of await page.locator("[data-film-card] pre, [data-sci] pre").allTextContents()) {
    expect(entries).toContain(text);
  }
});

test("the full list and manual citations are readable without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto(directory);
  await expect(page.locator(rows + ":visible")).toHaveCount(total);
  await expect(page.locator("[data-publication-filters]")).toBeHidden();
  await page.locator(rows + " bibtex-citation summary").first().click();
  await expect(page.locator(rows + " bibtex-citation pre").first()).toBeVisible();
  await page.close();
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(String(viewport.width) + "px", () => {
    test.use({ viewport });

    test("filters combine, survive navigation, and reset", async ({ page }) => {
      await page.goto(directory);
      const controls = page.locator("[data-publication-filters]");
      const input = controls.getByRole("searchbox");
      const year = controls.getByRole("combobox", { name: "Year" });
      const topic = controls.getByRole("combobox", { name: "Topic" });
      const visible = page.locator(rows + ":visible");
      async function verify(count) {
        await expect(visible).toHaveCount(count);
        await expect(controls.getByRole("status")).toHaveText("Showing " + count + " of " + total + " publications");
      }
      await verify(total);
      await controls.getByText("Featured").click();
      await verify(await page.locator(".representative-list li").count());
      await controls.getByText("With video").click();
      await verify(films.length);
      expect(await visible.locator("[data-video-tile]").evaluateAll(links =>
        links.map(a => new URL(a.href).pathname.replace("/yflin_web", "")).sort()
      )).toEqual(films.map(film => film.video).sort());
      await year.selectOption("2026");
      await input.fill("Kurylyk");
      await verify(1);
      await controls.getByText("Featured").click();
      await verify(0);
      await topic.selectOption("subsurface-energy");
      await input.fill("Grout Wang");
      await verify(1);
      const url = page.url();
      expect(new URL(url).searchParams.get("type")).toBe("featured");
      await page.reload();
      await expect(year).toHaveValue("2026");
      await expect(topic).toHaveValue("subsurface-energy");
      await expect(controls.getByText("Featured")).toHaveAttribute("aria-pressed", "true");
      await verify(1);
      await visible.locator("h3 a").click();
      await expect(page.locator(".publication-feature")).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(url);
      await expect(input).toHaveValue("Grout Wang");
      await verify(1);
      await controls.getByText("Reset").click();
      await verify(total);
      await expect(year).toHaveValue("");
      await expect(topic).toHaveValue("");
      await expect(input).toHaveValue("");
      expect(new URL(page.url()).search).toBe("");
      await input.fill("Advances in Water Resources 2027");
      await verify(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    });

    test("copy confirmation and manual selection on permission denial", async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "clipboard", { value: {
          async writeText(text) {
            if (window.copied) throw new DOMException("Denied", "NotAllowedError");
            window.copied = text;
          },
        } });
      });
      await page.goto(directory);
      const citation = page.locator(".publication-record bibtex-citation, .feature-header bibtex-citation").first();
      const button = citation.getByRole("button");
      const text = await citation.locator("pre").textContent();
      await button.click();
      await expect(button).toHaveText("Copied");
      expect(await page.evaluate(() => window.copied)).toBe(text);
      await expect(button).toHaveText("Copy BibTeX");
      await page.locator(rows + " h3 a").first().click();
      await expect(page.locator(".publication-feature")).toBeVisible();
      await button.click();
      await expect(citation.locator("pre")).toBeVisible();
      await expect(citation.getByRole("status")).toContainText("selected citation");
      expect(await page.evaluate(() => getSelection().toString())).toBe(text);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    });

    test("homepage sequence, 48% scroll threshold, manual stages and cinema", async ({ page }) => {
      await page.goto("./");
      const order = [".site-header", ".research-hero", ".hydraulic-trace-band", ".home-programs",
        ".home-proof", ".home-publications", ".featured-films", ".rereview-feature", ".home-team",
        ".home-notes", ".home-collaborate", ".site-footer"];
      expect(await page.locator(order.join(",")).evaluateAll((els, selectors) =>
        els.map(el => selectors.find(selector => el.matches(selector))), order)).toEqual(order);
      await expect(page.locator(".home-program")).toHaveCount(4);
      for (const path of ["concepts/", "concepts/lagging-theory/", "decision-lab/"]) {
        await expect(page.locator('.home-programs a[href="/yflin_web/' + path + '"]')).toBeVisible();
      }
      await expect(page.locator(".home-program__body a")).toHaveCount(4);
      await expect(page.locator(".publication-shortcuts a")).toHaveCount(2);
      await expect(page.locator(".home-note-list a")).toHaveCount(4);
      const steps = page.locator("[data-aquifer-step]");
      const plot = page.locator(".aquifer-plot");
      for (let i = 0; i < 4; i++) {
        if (i > 0) {
          await steps.nth(i).evaluate(async el => {
            scrollBy({ top: el.getBoundingClientRect().top - innerHeight * .48 - 4, behavior: "instant" });
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          });
          await expect(plot).toHaveAttribute("data-stage", String(i - 1));
        }
        await steps.nth(i).evaluate(el => scrollBy({ top: el.getBoundingClientRect().top - innerHeight * .48 + 4, behavior: "instant" }));
        await expect(plot).toHaveAttribute("data-stage", String(i));
        await expect(plot.locator("[data-visible]")).toHaveCount(i + 1);
      }
      for (const i of [1, 3, 0, 2]) {
        const button = steps.nth(i).getByRole("button");
        await button.click();
        await expect(button).toHaveAttribute("aria-pressed", "true");
        await expect(plot).toHaveAttribute("data-stage", String(i));
      }
      const dialog = page.locator(".cinema-dialog");
      for (const selector of [".home-publications", ".featured-films", ".rereview-feature"]) {
        const tile = page.locator(selector + " [data-video-tile]").first();
        await tile.click();
        await expect(dialog).toBeVisible();
        await expect(dialog.locator("video")).toHaveAttribute("src", await tile.evaluate(el => el.href));
        await dialog.locator("[data-close]").click();
        await expect(dialog).toBeHidden();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    });
  });
}

const previews = "[data-film-card] video";

test("gallery loads on demand, opens the matching film and respects captions", async ({ page }) => {
  const requests = [];
  page.on("request", request => {
    if (/\.(webm|mp4)(\?|$)/.test(request.url())) requests.push(request.url());
  });
  await page.goto(directory);
  const cards = page.locator("[data-film-card]");
  const featured = await page.locator(".representative-list a").evaluateAll(links => links.map(a => a.href));
  const expected = await page.locator(rows + "[data-video] h3 a").evaluateAll(
    (links, urls) => links.filter(link => urls.includes(link.href)).map(link => link.href), featured);
  expect(expected).toHaveLength(3);
  await expect(page.locator("[data-sci]")).toHaveCount(3);
  const upgraded = await page.locator("[data-sci] .sci-cite a").evaluateAll(links=>links.map(a=>a.href));
  const remaining = expected.filter(href=>!upgraded.includes(href));
  expect(remaining).toHaveLength(1);
  await expect(cards).toHaveCount(remaining.length);
  expect(requests).toEqual([]);
  const dialog = page.locator("dialog.cinema-dialog");
  for (const [index, href] of remaining.entries()) {
    const card = cards.nth(index);
    const tile = card.locator("[data-video-tile]");
    const video = card.locator("video");
    expect(await card.getByText("Read summary").evaluate(a => a.href)).toBe(href);
    await expect(video).toHaveAttribute("preload", "none");
    await tile.hover();
    await expect.poll(() => video.evaluate(v => !v.paused && v.currentTime > 0)).toBe(true);
    await page.mouse.move(0, 0);
    await expect(video).toHaveJSProperty("paused", true);
    await tile.focus();
    await expect(video).toHaveJSProperty("paused", false);
    await tile.click();
    await expect(dialog).toBeVisible();
    await expect(video).toHaveJSProperty("paused", true);
    await expect(dialog.locator("video")).toHaveAttribute("src", await tile.evaluate(a => a.href));
    await expect(dialog.locator("track")).toHaveAttribute("src", await tile.getAttribute("data-captions"));
    await dialog.locator("[data-close]").click();
  }
  for (const trigger of await page.locator("[data-sci] [data-video-tile]").all()) {
    await trigger.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("video")).toHaveAttribute("src", await trigger.evaluate(a=>a.href));
    await expect(dialog.locator("track")).toHaveAttribute("src", await trigger.getAttribute("data-captions"));
    await dialog.locator("[data-close]").click();
  }
  const exception = page.locator(rows + ' a[href*="/2025-10-6/"][data-video-tile]');
  await exception.click();
  await expect(dialog.locator("track")).toHaveCount(1);
  await expect(dialog.locator("[data-cc]")).toHaveAttribute("aria-pressed", "false");
});

test("gallery keeps posters with reduced motion and supports copying", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", {
    value: { async writeText(text) { window.copied = text; } },
  }));
  await page.goto(directory);
  const card = page.locator("[data-film-card]").first();
  await card.hover();
  await card.locator("[data-video-tile]").focus();
  await card.getByRole("button", { name: "Copy BibTeX" }).click();
  await expect(card.getByRole("button")).toHaveText("Copied");
  expect(await page.evaluate(() => window.copied)).toBe(await card.locator("pre").textContent());
  expect(await page.locator(previews).evaluateAll(videos =>
    videos.every(v => v.paused && !v.hasAttribute("src") && v.poster))).toBe(true);
});

test("touch previews play exclusively at the center and stop on pause, hide or reduced motion", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await page.goto(directory);
  expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
  const videos = page.locator(previews);
  await videos.evaluateAll(items => {
    window.peak = 0;
    for (const v of items) v.addEventListener("play", () => {
      window.peak = Math.max(window.peak, items.filter(item => !item.paused).length);
    });
  });
  const playing = () => videos.evaluateAll(items => items.filter(v => !v.paused).length);
  const center = i => videos.nth(i).evaluate(v => v.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(videos).toHaveCount(1);
  for (let i = 0; i < await videos.count(); i++) {
    await center(i);
    await expect.poll(() => videos.nth(i).evaluate(v => !v.paused && v.currentTime > 0)).toBe(true);
    expect(await playing()).toBe(1);
  }
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(playing).toBe(0);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(playing).toBe(1);
  await page.getByRole("button", { name: "Pause previews" }).click();
  await center(0);
  await expect.poll(playing).toBe(0);
  await page.getByRole("button", { name: "Resume previews" }).click();
  await center(0);
  await expect.poll(playing).toBe(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(playing).toBe(0);
  expect(await page.evaluate(() => window.peak)).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.close();
});

test("an unavailable preview leaves the poster and full film link usable", async ({ page }) => {
  await page.route("**/animations/publications/*.webm", route => route.abort());
  await page.goto(directory);
  const card = page.locator("[data-film-card]").first();
  const request = page.waitForEvent("requestfailed", r => r.url().endsWith(".webm"));
  await card.hover();
  await request;
  await expect(card.locator("video")).not.toHaveAttribute("src", /.+/);
  await expect(card.locator("video")).toHaveJSProperty("paused", true);
  await expect(card.locator("video")).toHaveAttribute("poster", /poster\.(png|webp)$/);
  await card.locator("[data-video-tile]").click();
  await expect(page.locator(".cinema-dialog video")).toHaveAttribute("src", /\.mp4$/);
});

test("the research globe selects real papers, figures and matching videos", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(directory);
  const wall = page.locator("#research-wall");
  const sphere = wall.locator(".sphere");
  await expect(wall.locator(".tile")).toHaveCount(papers.length);
  const data = await wall.evaluate(el => JSON.parse(el.dataset.globe));
  expect(data.map(item => item.id).sort()).toEqual(papers.map(p => p.id).sort());
  await expect(wall.locator(".view")).toHaveAttribute("aria-pressed", "true");
  await expect(wall.locator(".sheet .plane:visible")).toHaveCount(1);
  await wall.locator(".view").click();
  await expect(wall.locator(".sheet .plane:visible")).toHaveCount(5);
  await wall.locator(".view").click();
  await expect(wall.locator(".credit a").first()).toHaveAttribute("href", /S0309170825000910-gr1_lrg.jpg$/);
  await wall.locator("[data-video-tile]").click();
  const dialog = page.locator(".cinema-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("h2")).toHaveText(data[0].title);
  await expect(dialog.locator("video")).toHaveAttribute("src", new URL(data[0].video.src, page.url()).href);
  await dialog.locator("[data-close]").click();
  await sphere.press("ArrowRight");
  await expect(wall.locator("h2")).toHaveText(data[1].title);
  await sphere.press("ArrowLeft");
  await sphere.scrollIntoViewIfNeeded();
  const box = await sphere.boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x-box.width*.24,y,{steps:8});
  await page.mouse.up();
  await expect(wall).not.toHaveAttribute("data-selected",data[0].id);
  for (const button of await wall.locator("button[data-topic]").all()) {
    const topic = await button.getAttribute("data-topic");
    const matches = data.filter(p => topic === "figures" ? p.figure : topic === "all" || p.topic === topic);
    await button.click();
    await expect(wall.locator(".count")).toHaveText("1 / "+matches.length);
    await expect(wall.locator(".detail")).toHaveAttribute("href", matches[0].url);
    await wall.locator("[data-step='-1']").click();
    await expect(wall.locator("h2")).toHaveText(matches.at(-1).title);
  }
  await expect(page.locator(rows+":visible")).toHaveCount(total);
});

test("mobile globe selection and returning from a paper work with Astro navigation", async ({browser,baseURL}) => {
  const page = await browser.newPage({baseURL, viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await page.goto("./");
  await page.locator('a[href$="/publications/#research-wall"]').click();
  const wall = page.locator("#research-wall");
  const topics = wall.locator("select");
  await expect(topics).toBeVisible();
  await topics.selectOption("lagging-theory");
  const count = papers.filter(p=>p.primaryTheme==="lagging-theory").length;
  await expect(wall.locator(".count")).toHaveText("1 / "+count);
  await wall.locator("[data-step='1']").tap();
  await expect(wall.locator(".count")).toHaveText("2 / "+count);
  const title = await wall.locator("h2").textContent();
  await wall.locator(".detail").tap();
  await expect(page.locator("h1")).toHaveText(title);
  await page.goBack();
  await expect(topics).toBeVisible();
  await topics.selectOption("all");
  await wall.locator("[data-step='1']").tap();
  await expect(wall.locator(".count")).toHaveText("2 / "+papers.length);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.close();
});

test("the paper figure view contains only cited art and preserves complete flat figures", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(directory);
  const wall = page.locator("#research-wall");
  await expect(wall.locator('[data-topic="figures"]')).toHaveAttribute("aria-pressed", "true");
  const verified = await wall.evaluate(root => JSON.parse(root.dataset.globe).filter(p => p.figure));
  // One reply shows its title block; three papers of December 2026 have no cited figure yet.
  const plain = ["2027-lagging-regionalization", "2027-two-layer-lagging-parameters", "2026-forcing-dependent-memory"];
  expect(verified).toHaveLength(papers.length - 1 - plain.length);
  await expect(wall.locator(".tile:not([hidden])")).toHaveCount(verified.length);
  await expect(wall.locator('.tile:is([data-kind="poster"],[data-kind="text"]):not([hidden])')).toHaveCount(0);
  const sources = new Set();
  for (const paper of verified) {
    const f = paper.figure;
    await expect(wall).toHaveAttribute("data-selected", paper.id);
    const credit = wall.locator(".credit a");
    await expect(credit.first()).toHaveAttribute("href", f.src);
    expect(sources.has(f.src)).toBe(false);
    sources.add(f.src);
    if (f.companion) await expect(credit.nth(1)).toHaveAttribute("href", f.companion.src);
    if (f.kind === "plate") {
      await expect(wall.locator(".sheet .plane:visible")).toHaveCount(f.companion ? 2 : 1);
      expect(await wall.locator(".sheet img").evaluateAll(async images => {
        await Promise.all(images.map(img => img.decode()));
        return images.every(img => img.naturalWidth > 0);
      })).toBe(true);
      await wall.locator(".view").click();
      const depths = await wall.locator(".sheet .plane:visible").evaluateAll(nodes => nodes.map(el => el.dataset.depth));
      expect(new Set(depths).size).toBeGreaterThan(1);
      if (f.columns) expect(depths).toHaveLength(f.columns.length + f.columns.filter(Boolean).length);
      await wall.locator(".view").click();
    }
    await wall.locator('[data-step="1"]').click();
  }
  await expect(wall).toHaveAttribute("data-selected", verified[0].id);
  await wall.locator('[data-topic="all"]').click();
  await expect(wall.locator(".tile:not([hidden])")).toHaveCount(papers.length);
  await expect(wall.locator('.tile[data-kind="poster"]')).toHaveCount(0);
  await expect(wall.locator('.tile[data-kind="text"]')).toHaveCount(plain.length);
});

test("the unillustrated reply uses its own title and the reader opens full plates", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(directory);
  const wall = page.locator("#research-wall");
  const reader = wall.locator(".reader");
  const expand = wall.getByRole("button", { name: "Enlarge original artwork" });
  await wall.locator('[data-topic="all"]').click();
  const data = await wall.evaluate(root => JSON.parse(root.dataset.globe));
  expect(data.filter(p => p.titleBlock).map(p => p.id)).toEqual(["2025-02-14"]);
  for (const item of data) {
    if (item.id === "2026-transient-spherical-thermal-cloak" || item.titleBlock) {
      await expect(wall).toHaveAttribute("data-selected", item.id);
      await expand.click();
      await expect(reader).toBeVisible();
      await expect(reader.locator("img")).toHaveCount(item.titleBlock ? 1 : 2);
      await expect(reader.locator("img").first()).toHaveAttribute("src", item.image);
      await page.keyboard.press("Escape");
      await expect(expand).toBeFocused();
      if (item.titleBlock) {
        await expect(wall.locator(".credit")).toHaveText("Title & byline · Lin & Yeh · Author manuscript");
        await expect(wall.locator(".credit a")).toHaveAttribute("href", item.titleBlock.src);
        await wall.locator(".view").click();
        await expect(wall.locator(".sheet .plane:visible")).toHaveCount(2);
        break;
      }
    }
    await wall.locator(".sphere").press("ArrowRight");
  }
});
