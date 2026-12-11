import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { toBibTeX } from "../src/lib/bibtex.ts";

const papers = JSON.parse(readFileSync("src/data/publications.generated.json", "utf8"));
const directory = "publications/";
const rows = ".publication-record";

test("each directory entry has a unique article citation with the original metadata", async ({ page }) => {
  await page.goto(directory);
  const entries = await page.locator(rows + " pre").allTextContents();
  const byKey = new Map(entries.map(text => [text.match(/^@article\{([\w-]+),/)[1], text]));
  expect(byKey.size).toBe(papers.length);
  for (const paper of papers) {
    const text = toBibTeX(paper);
    expect(byKey.get(paper.id)).toBe(text);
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

test("the full list and manual citations are readable without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto(directory);
  await expect(page.locator(rows + ":visible")).toHaveCount(papers.length);
  await expect(page.locator("[data-publication-filters]")).toBeHidden();
  await page.locator("bibtex-citation summary").first().click();
  await expect(page.locator("bibtex-citation pre").first()).toBeVisible();
  await page.close();
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(String(viewport.width) + "px", () => {
    test.use({ viewport });

    test("filters combine, survive navigation, and reset", async ({ page }) => {
      await page.goto(directory);
      const controls = page.locator("[data-publication-filters]");
      const input = controls.getByRole("searchbox");
      const year = controls.getByRole("combobox");
      const visible = page.locator(rows + ":visible");
      async function verify(count) {
        await expect(visible).toHaveCount(count);
        await expect(controls.getByRole("status")).toHaveText("Showing " + count + " of " + papers.length + " publications");
      }
      await verify(papers.length);
      await controls.getByText("Featured").click();
      await verify(await page.locator(".representative-list li").count());
      await controls.getByText("With video").click();
      await verify(await page.locator(rows + " video").count());
      await year.selectOption("2026");
      await input.fill("Kurylyk");
      await verify(1);
      await controls.getByText("Featured").click();
      await verify(0);
      await input.fill("Grout Wang");
      await verify(1);
      const url = page.url();
      expect(new URL(url).searchParams.get("type")).toBe("featured");
      await page.reload();
      await expect(year).toHaveValue("2026");
      await expect(controls.getByText("Featured")).toHaveAttribute("aria-pressed", "true");
      await verify(1);
      await visible.locator("h3 a").click();
      await expect(page.locator(".publication-feature")).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(url);
      await expect(input).toHaveValue("Grout Wang");
      await verify(1);
      await controls.getByText("Reset").click();
      await verify(papers.length);
      await expect(year).toHaveValue("");
      await expect(input).toHaveValue("");
      expect(new URL(page.url()).search).toBe("");
      await input.fill("Advances in Water Resources 2027");
      await verify(1);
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
      const citation = page.locator("bibtex-citation").first();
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
      await expect(page.locator(".home-note-list a")).toHaveCount(4);
      const steps = page.locator("[data-aquifer-step]");
      const plot = page.locator(".aquifer-plot");
      for (let i = 0; i < 4; i++) {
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
