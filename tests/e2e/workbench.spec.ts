import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { examples } from "../../lib/logic/examples";

test("edits live, retains the last diagram during errors, and highlights gates from the breakdown", async ({ page }) => {
  await page.goto("/");
  const input = page.getByRole("textbox", { name: "Ekspresi Boolean" });
  await expect(input).toHaveValue(examples[3].source);
  const diagram = page.getByRole("img", { name: /Diagram gerbang untuk/ });
  await expect(diagram.locator("[data-gate]")).toHaveCount(6);
  await expect(page.locator(".truthy-row")).toHaveCount(2);
  await input.fill("A++B");
  const issue = page.getByRole("main").getByRole("alert");
  await expect(issue).toContainText("posisi 3");
  await expect(diagram.locator("[data-gate]")).toHaveCount(6);
  await expect(page.getByRole("button", { name: "Unduh SVG" })).toBeDisabled();
  await issue.getByRole("button").click();
  await expect(input).toBeFocused();
  expect(await input.evaluate((node) => (node as HTMLInputElement).selectionStart)).toBe(2);

  await input.fill("Z = (A+B)'");
  await expect(diagram.locator("[data-gate]")).toHaveCount(2);
  await page.getByRole("tab", { name: "Langkah" }).click();
  await page.getByRole("button", { name: /^G1/ }).click();
  await expect(diagram.locator("[data-gate='G1']")).toHaveAttribute("data-active", "true");
  await page.getByRole("button", { name: "Opsi diagram" }).click();
  await page.getByRole("checkbox", { name: /Gabungkan menjadi NAND\/NOR/ }).check();
  await expect(diagram.locator("[data-gate]")).toHaveCount(1);
  await expect(page.getByRole("tabpanel")).toContainText("NOR(A, B)");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Perbesar" }).click();
  await expect(page.getByText("125%")).toBeVisible();
  await page.getByRole("button", { name: "Sesuaikan ke kanvas" }).click();
  await expect(page.getByText("100%")).toBeVisible();

  await page.getByRole("button", { name: "Bersihkan" }).click();
  await expect(page.getByText("Mulai dari fungsi logika")).toBeVisible();
  await page.getByRole("button", { name: "Latihan 2" }).click();
  await expect(input).toHaveValue(examples[1].source);
  await expect(diagram.locator("[data-gate]")).toHaveCount(3);
});

test("exports complete SVG and PNG and restores the circuit from a share link", async ({ context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/?f=Y%3D%28AB%29%27&n=logic&o=2%2Cmerge%2Cunlabeled");
  const input = page.getByRole("textbox", { name: "Ekspresi Boolean" });
  await expect(input).toHaveValue("Y=(AB)'");
  await expect(page.locator(".diagram-svg")).toContainText("NAND");

  await page.getByRole("button", { name: "Perbesar" }).click();
  const [svg] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Unduh SVG" }).click()]);
  expect(svg.suggestedFilename()).toBe("logic-gates-Y.svg");
  const svgContent = await readFile(await svg.path(), "utf8");
  expect(svgContent).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svgContent).toContain('fill="#ffffff"');
  expect(svgContent).toContain("viewBox");
  expect(svgContent).not.toContain("scale(1.25)");
  expect(svgContent).not.toContain("var(--diagram-");

  await page.getByRole("button", { name: "Pengaturan ekspor" }).click();
  await page.getByLabel("Latar").selectOption("transparent");
  await page.getByLabel("Skala PNG").selectOption("3");
  await page.keyboard.press("Escape");
  const [png] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Unduh PNG" }).click()]);
  expect(png.suggestedFilename()).toBe("logic-gates-Y.png");
  const pngBytes = await readFile(await png.path());
  expect(pngBytes.subarray(1, 4).toString()).toBe("PNG");
  const svgWidth = Number(await page.locator(".diagram-svg").getAttribute("width"));
  expect(pngBytes.readUInt32BE(16)).toBe(svgWidth * 3);

  await page.getByRole("button", { name: "Salin CSV" }).click();
  expect((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, "")).toBe("A,B,Y\n0,0,1\n0,1,1\n1,0,1\n1,1,0");

  await page.getByRole("button", { name: "Bagikan", exact: true }).click();
  await page.getByRole("button", { name: "Salin tautan" }).click();
  const url = await page.getByRole("textbox", { name: "Bagikan rangkaian" }).inputValue();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
  await page.goto(url);
  await expect(input).toHaveValue("Y=(AB)'");
  await expect(page.locator(".diagram-svg")).toContainText("NAND");
  await expect(page.getByRole("button", { name: "Notasi: Proposisional" })).toBeVisible();
  await expect(page).toHaveTitle(/Y=\(AB\)'/);

  const preview = await page.request.get(`/og${new URL(url).search}`);
  expect(preview.headers()["content-type"]).toMatch(/^image\/png/);
  const previewBytes = await preview.body();
  expect(previewBytes.readUInt32BE(16)).toBe(1200);
  expect(previewBytes.readUInt32BE(20)).toBe(630);
});

test("changes theme and language and links the guide exercises back to the editor", async ({ page }) => {
  await page.goto("/");
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Gunakan tema gelap" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);

  await page.getByRole("button", { name: "Bahasa" }).click();
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("link", { name: "Guide" }).click();
  await expect(page.getByRole("heading", { name: "Logic Gates Maker Guide" })).toBeVisible();
  await page.getByRole("link", { name: /Exercise 5/ }).click();
  await expect(page.getByRole("textbox", { name: "Boolean expression" })).toHaveValue(examples[4].source);
});

test("renders every lecture example as a readable diagram", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const editor = page.getByRole("textbox", { name: "Ekspresi Boolean" });
  await page.screenshot({ path: testInfo.outputPath("workbench-desktop.png") });
  for (const { number, source } of examples) {
    await editor.fill(source);
    await expect(page.getByRole("img", { name: new RegExp(`Diagram gerbang untuk ${source.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`) })).toBeVisible();
    await testInfo.attach(`Latihan ${number}`, { body: await page.locator(".canvas-frame").screenshot(), contentType: "image/png" });
  }
});

test.describe("mobile workbench", () => {
  test.use({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });

  test("fits 360 px and exposes all 256 combinations for eight inputs", async ({ page }, testInfo) => {
    await page.goto("/");
    await page.screenshot({ path: testInfo.outputPath("workbench-mobile.png"), fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    const input = page.getByRole("textbox", { name: "Ekspresi Boolean" });
    await input.fill("Y=ABCDEFGH");
    await expect(page.getByText("256 kombinasi")).toBeVisible();
    await expect(page.getByRole("tabpanel").locator("tbody tr")).toHaveCount(256);
    await expect(page.locator(".truthy-row")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await page.getByRole("tab", { name: "Opsi", exact: true }).click();
    await page.getByRole("checkbox", { name: /Maksimal 2 input/ }).check();
    await expect(page.locator("[data-gate]")).toHaveCount(7);
  });
});
