import { chromium } from "playwright-core";
import path from "node:path";
import fs from "node:fs";

const DASHBOARD_URL = process.env.DASHBOARD_URL || "http://127.0.0.1:3000";
const EXPORT_DIR = path.resolve(process.cwd(), "..", "..", "exports");
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

async function waitForDashboardReady(page) {
  await page.waitForSelector("#dashboard-root", { state: "visible", timeout: 30000 });
  await page.waitForFunction(
    () => document.querySelectorAll("table tbody tr").length > 0,
    { timeout: 30000 }
  );
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  });
  await page.waitForTimeout(800);
}

async function run() {
  fs.mkdirSync(EXPORT_DIR, { recursive: true });
  const browser = await chromium.launch({
    executablePath: EDGE_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  try {
    // 1. Full-page capture with Dynamic Viewport Extension (1600px CSS width @ 2x DPR)
    {
      const context = await browser.newContext({
        viewport: { width: 1600, height: 1000 },
        deviceScaleFactor: 2,
      });
      const page = await context.newPage();
      await page.goto(DASHBOARD_URL, { waitUntil: "networkidle" });
      await waitForDashboardReady(page);

      const dims = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        clientWidth: document.documentElement.clientWidth,
      }));
      // Dynamic Viewport Extension so sidebars & full layout extend cleanly
      await page.setViewportSize({ width: 1600, height: dims.scrollHeight });
      await page.waitForTimeout(400);

      const outFull = path.join(EXPORT_DIR, "dashboard_full-page.png");
      await page.screenshot({ path: outFull, fullPage: true });
      console.log("Captured full-page:", outFull, "CSS dims:", {
        width: 1600,
        height: dims.scrollHeight,
        overflowX: dims.scrollWidth > dims.clientWidth,
      });
      await context.close();
    }

    // 2. 16:9 landscape capture (1920x1080 CSS px @ 2x DPR -> 3840x2160 px)
    {
      const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
        deviceScaleFactor: 2,
      });
      const page = await context.newPage();
      await page.goto(DASHBOARD_URL, { waitUntil: "networkidle" });
      await waitForDashboardReady(page);

      const dims = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      const out169 = path.join(EXPORT_DIR, "dashboard_16x9.png");
      await page.screenshot({ path: out169, fullPage: false });
      console.log("Captured 16:9:", out169, "overflowX:", dims.scrollWidth > dims.clientWidth);
      await context.close();
    }

    // 3. 16:10 landscape capture (1920x1200 CSS px @ 2x DPR -> 3840x2400 px)
    {
      const context = await browser.newContext({
        viewport: { width: 1920, height: 1200 },
        deviceScaleFactor: 2,
      });
      const page = await context.newPage();
      await page.goto(DASHBOARD_URL, { waitUntil: "networkidle" });
      await waitForDashboardReady(page);

      const dims = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      const out1610 = path.join(EXPORT_DIR, "dashboard_16x10.png");
      await page.screenshot({ path: out1610, fullPage: false });
      console.log("Captured 16:10:", out1610, "overflowX:", dims.scrollWidth > dims.clientWidth);
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
