import { test, expect } from "@playwright/test";
test.use({
  launchOptions: { channel: "chrome" },
  hasTouch: true,
  viewport: { width: 390, height: 844 },
});
test("play, multi-touch, pause, capture and restart", async ({
  page,
  context,
}) => {
  test.setTimeout(60000);
  const failures: string[] = [];
  page.on("pageerror", (e) => failures.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400 || r.url().endsWith("/costume"))
      failures.push(r.url());
  });
  await page.goto(process.env.KTV_URL || "http://localhost:5173/");
  await page.locator("#pick1").tap();
  await page.locator("#start").tap();
  await page.locator("#skip").tap();
  const cdp = await context.newCDPSession(page);
  const box = (s: string) => page.locator(s).boundingBox();
  const a = (await box("#stick"))!,
    b = (await box("#power"))!;
  const fingers = [
    { id: 1, x: a.x + a.width / 2, y: a.y + 5 },
    { id: 2, x: b.x + b.width / 2, y: b.y + b.height / 2 },
  ];
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: fingers,
  });
  await expect(page.locator("#power")).toHaveText("Đã dùng");
  await page.waitForTimeout(500);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator("#pause").tap();
  await expect(page.locator("#resume")).toBeVisible();
  await page.locator("#resume").tap();
  await page.locator("#sound").tap();
  await page.locator("#sound").tap();
  await page.locator("#again").waitFor({ timeout: 25000 });
  await page.locator("#again").tap();
  await expect(page.locator("#power")).toContainText("Hét");
  await page.keyboard.press("Escape");
  await page.locator("#back").tap();
  await page.locator("#record").tap();
  await expect(page.locator("dialog")).toBeVisible();
  expect(failures).toEqual([]);
});
