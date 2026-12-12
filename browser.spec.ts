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

test("escape by keyboard with active pursuers and retain both score eras", async ({
  page,
}) => {
  test.setTimeout(130_000);
  await page.goto(process.env.KTV_URL || "http://localhost:5173/");
  await page.waitForSelector("#start");
  test.skip(
    !(await page.evaluate(() => !!(window as any).debugKTV)),
    "Seeded input driver is dev only",
  );
  await page.evaluate(() => {
    localStorage.ktv_v2 = JSON.stringify({
      scores: [{ hero: 2, time: 50, points: 3333 }],
      badges: [6],
    });
  });
  await page.reload();
  await page.click("#pick0");
  await page.evaluate(() => {
    const debug = (window as any).debugKTV;
    debug.start(0, 1);
    const r = debug.round,
      route = r.route.slice();
    let last = "",
      target = route.shift();
    const press = (type: string, code: string) =>
      window.dispatchEvent(new KeyboardEvent(type, { code }));
    function steer() {
      if (r.end) {
        if (last) press("keyup", last);
        return;
      }
      const gap = (e: any) => Math.hypot(e.x - r.p.x, e.y - r.p.y);
      if (
        !r.used &&
        r.enemies.some((e: any) => e.active && e.until <= r.t && gap(e) < 1.4)
      ) {
        press("keydown", "Space");
        press("keyup", "Space");
      }
      if (r.near && [3, 4, 7, 8].includes(r.near.id) && r.apron <= r.t) {
        press("keydown", "KeyE");
        press("keyup", "KeyE");
      }
      const dx = (target % 25) - r.p.x,
        dy = Math.floor(target / 25) - r.p.y;
      if (Math.hypot(dx, dy) < 0.15) {
        target = route.shift();
        if (target !== undefined) return steer();
        return;
      }
      const next =
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? "KeyD"
            : "KeyA"
          : dy > 0
            ? "KeyS"
            : "KeyW";
      if (next !== last) {
        if (last) press("keyup", last);
        press("keydown", next);
        last = next;
      }
      requestAnimationFrame(steer);
    }
    steer();
  });
  await page.locator("#again").waitFor({ timeout: 112000 });
  const result = await page.evaluate(() => JSON.parse(localStorage.ktv_v2));
  expect(result.scores).toHaveLength(1);
  expect(result.badges).toContain(6);
  await page.reload();
  await page.click("#record");
  await expect(page.locator("dialog")).toContainText(
    result.scores[0].points + " đ",
  );
  await page.click("summary");
  await expect(page.locator("details")).toContainText("3333");
});

test("audio follows bill, event, pause, mute, replay and saved mixer", async ({
  page,
}) => {
  await page.goto(process.env.KTV_URL || "http://localhost:5173/");
  await page.waitForSelector("#start");
  test.skip(
    !(await page.evaluate(() => !!(window as any).debugKTV)),
    "Audio diagnostics are dev only",
  );
  const status = () => page.evaluate(() => (window as any).debugKTV.audio);
  await page.click("#help");
  await page.locator('[data-level="musicVolume"]').fill("35");
  await page.locator('[data-level="effectsVolume"]').fill("55");
  await page.click("#close");
  await expect.poll(async () => (await status()).running).toBe(true);
  await page.click("#start");
  await expect.poll(async () => (await status()).scene).toBe("bill");
  await page.waitForTimeout(1300);
  expect((await status()).voices).toBe(0);
  await page.click("#skip");
  await page.evaluate(() => {
    const r = (window as any).debugKTV.round;
    r.fire(4);
    r.enemies[0].x = r.p.x - 2;
  });
  await expect.poll(async () => (await status()).danger).toBeGreaterThan(0.5);
  expect((await status()).remix).toBe(true);
  await page.evaluate(() => (window as any).debugKTV.round.fire(8));
  await expect.poll(async () => (await status()).percussion).toBe(true);
  await page.click("#pause");
  const time = () => page.evaluate(() => (window as any).debugKTV.round.t);
  const frozen = await time();
  await page.waitForTimeout(200);
  expect(await time()).toBe(frozen);
  expect((await status()).voices).toBe(0);
  await page.click("#resume");
  await page.click("#sound");
  expect((await status()).voices).toBe(0);
  await page.click("#sound");
  await expect.poll(async () => (await status()).voices).toBeGreaterThan(0);
  await page.evaluate(() => {
    (window as any).debugKTV.round.clock = 0.01;
  });
  await page.waitForSelector("#again");
  expect((await status()).scene).toBe("lose");
  await page.click("#again");
  expect((await status()).scene).toBe("run");
  expect((await status()).percussion).toBe(false);
  await page.reload();
  await page.waitForSelector("#start");
  expect(await status()).toMatchObject({
    musicVolume: 0.35,
    effectsVolume: 0.55,
    scene: "lobby",
  });
});
