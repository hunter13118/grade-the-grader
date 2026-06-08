import { test, expect } from "@playwright/test";
import { installGeminiMock } from "./helpers/mock-gemini.js";
import { mkdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SHOTS = resolve(__dirname, "screenshots");

async function snap(page, name) {
  await mkdir(SHOTS, { recursive: true });
  await page.screenshot({ path: resolve(SHOTS, `${name}.png`), fullPage: true });
}

test.describe("GradeTheGrader — live UI", () => {
  test.beforeEach(async ({ page }) => {
    await installGeminiMock(page);
  });

  test("hero and input panel", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "GradeTheGrader" })).toBeVisible();
    await expect(page.getByText("Multi-judge AI evaluation")).toBeVisible();
    await snap(page, "01-hero");
  });

  test("load sample and preset rubric", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Load sample" }).click();
    await expect(page.locator("textarea")).not.toHaveValue("");
    await snap(page, "02-sample-loaded");

    await page.locator("select").selectOption("essay_clarity");
    await expect(page.getByText(/Thesis/)).toBeVisible();
    await snap(page, "03-preset-essay");
  });

  test("custom rubric mode", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("checkbox", { name: "Custom rubric" }).check();
    await page.getByPlaceholder(/comma/i).fill("Tone, Flow, Grammar, Insight");
    await snap(page, "04-custom-rubric");
  });

  test("full evaluation flow with mocked judges", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Load sample" }).click();
    await snap(page, "05-before-eval");

    await page.getByRole("button", { name: "Run evaluation" }).click();
    await expect(page.getByRole("heading", { name: "Score matrix" })).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByRole("heading", { name: "Judge profiles" })).toBeVisible();
    await snap(page, "06-results-matrix-radar");

    const dissent = page.getByRole("heading", { name: "Dissent highlight" });
    await expect(dissent).toBeVisible();
    await snap(page, "07-dissent");

    await page.getByRole("button", { name: "Copy JSON" }).click();
    await expect(page.getByRole("button", { name: "Copied!" })).toBeVisible();
    await snap(page, "08-copy-json");

    await expect(page.getByText("Saved sessions")).toBeVisible();
    await snap(page, "09-session-history");
  });
});
