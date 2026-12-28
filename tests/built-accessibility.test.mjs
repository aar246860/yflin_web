import { expect, test } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

// Inspect the initial HTML, including closed dialogs, before page scripts run.
test("built content has an unbroken outline and intrinsic image dimensions", async ({ page }) => {
  const files = (await readdir("dist", { recursive: true })).filter(path => path.endsWith(".html"));
  let contentPages = 0;
  for (const path of files) {
    const html = await readFile(join("dist", path), "utf8");
    const result = await page.evaluate(markup => {
      const doc = new DOMParser().parseFromString(markup, "text/html");
      const headings = [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6")];
      const levels = headings.map(el => Number(el.tagName.slice(1)));
      return {
        redirect: !!doc.querySelector('meta[http-equiv="refresh" i]'),
        h1s: levels.filter(level => level === 1).length,
        skips: levels.filter((level, i) => i > 0 && level > levels[i - 1] + 1),
        empty: headings.filter(el => !el.textContent.trim()).map(el => el.tagName),
        missingDimensions: [...doc.images].filter(img =>
          !["width", "height"].every(attr => /^[1-9]\d*$/.test(img.getAttribute(attr)))
        ).map(img => img.getAttribute("src")),
      };
    }, html);
    expect(result.missingDimensions, path).toEqual([]);
    if (result.redirect || /^google[0-9a-f]+\.html$/.test(path)) continue;
    contentPages++;
    expect(result.h1s, path).toBe(1);
    expect(result.skips, path).toEqual([]);
    expect(result.empty, path).toEqual([]);
  }
  expect(contentPages).toBeGreaterThanOrEqual(114);
});

test("summary pages share their photograph, fonts and reciprocal language links", async ({ page }) => {
  const languages = { en: "research-summary/", "zh-Hant": "zh/research-summary/" };
  for (const [lang, path] of Object.entries(languages)) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("h1")).toHaveCSS("font-family", /^"Newsreader Variable"/);
    await expect(page.locator("body")).toHaveCSS("font-family", /^"Inter Variable"/);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    const root = canonical.slice(0, -path.length);
    const picture = new URL("media/team-life/jpgu-2026/jpgu-2026-team-selfie.jpg", root).href;
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", picture);
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", picture);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    for (const [targetLang, targetPath] of Object.entries(languages)) {
      const target = new URL(targetPath, root).href;
      await expect(page.locator('link[hreflang="' + targetLang + '"]')).toHaveAttribute("href", target);
    }
  }
  // A page in one language only names no other.
  await page.goto("glossary/");
  await expect(page.locator("link[hreflang]")).toHaveCount(0);
});
