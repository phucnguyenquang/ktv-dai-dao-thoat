import { describe, expect, it } from "vitest";
import {
  Round,
  path,
  dist,
  cell,
  xy,
  start,
  exit,
  W,
  make,
  dailyChallenge,
  clubBills,
} from "./src/sim";
const tick = (r: Round, n: number, x = 0, y = 0) => {
  for (let i = 0; i < n; i++) r.step(1 / 60, x, y);
};
describe("Club", () => {
  for (let m = 0; m < 3; m++)
    for (let h = 0; h < 3; h++)
      it("map " + m + " hero " + h, () => {
        const r = new Round(h, m, 100 + m * 3 + h);
        const way = path(r.walls, start, exit);
        expect(way.length).toBeGreaterThan(150);
        for (const a of [...r.items, ...r.cast, ...r.enemies])
          expect(path(r.walls, start, cell(a)).length).toBeGreaterThan(0);
        r.skill();
        const expiry = [r.dash, r.enemies[0].until, r.lure][h];
        tick(r, 2);
        r.skill();
        expect([r.dash, r.enemies[0].until, r.lure][h]).toBe(expiry);
        r.enemies.forEach((e) => (e.until = 120));
        r.queue = [0, 5];
        for (const i of way) {
          const a = xy(i);
          for (let j = 0; j < 80 && !r.end && dist(a, r.p) > 0.06; j++)
            r.step(
              1 / 60,
              a.x - r.p.x > 0.05 ? 1 : a.x - r.p.x < -0.05 ? -1 : 0,
              a.y - r.p.y > 0.05 ? 1 : a.y - r.p.y < -0.05 ? -1 : 0,
            );
          if (r.end) break;
        }
        expect(r.end).toBe("win");
        expect(r.points).toBeGreaterThan(1000);
      });
  it("no wall crossing or clock overrun", () => {
    const r = new Round(0, 1);
    r.enemies.forEach((e) => (e.until = 200));
    tick(r, 300, 1);
    expect(r.p.x).toBeLessThan(23.5);
    r.items = [make(15, cell(r.p)), make(15, cell(r.p)), make(15, cell(r.p))];
    tick(r, 1);
    expect(r.clock).toBeCloseTo(95, 1);
    tick(r, 5800);
    expect(r.reason).toBe("Hết giờ");
  });
  for (let i = 0; i < 6; i++)
    it("NPC and event " + i, () => {
      const r = new Round(i % 3, i % 3);
      const n = make(i + 3, start);
      r.cast = [n];
      r.enemies[0] = make(9, start + W);
      r.interact();
      expect(n.used).toBe(true);
      r.fire(i);
      expect(r.event).toBe(i);
      r.enemies.forEach((e) => (e.until = 10));
      tick(r, 380, 1, -1);
      expect(r.event).toBe(-1);
      expect(r.walls.has(cell(r.p))).toBe(false);
    });
  it("manager catches a stationary player", () => {
    const r = new Round(1, 0);
    tick(r, 600);
    expect(r.end).toBe("lose");
  });
});
it("stun is short for a nearby guard, long for the manager, never global", () => {
  const r = new Round(1, 0);
  r.enemies[1] = make(10, start + 1);
  r.skill();
  expect(r.enemies.map((a) => a.until)).toEqual([4, 2, 0]);
});
it("a wall blocks vision, a staff doorway allows it", () => {
  const r = new Round(2, 0);
  expect(r.see({ x: 9, y: 17 }, { x: 9, y: 19 })).toBe(false);
  expect(r.see({ x: 17, y: 17 }, { x: 17, y: 19 })).toBe(true);
});
it("livestream requires a manager in frame and can only be used once", () => {
  const r = new Round(1, 0);
  r.cast = [make(4, start)];
  r.interact();
  expect(r.live).toBe(false);
  r.enemies[0] = make(9, start + W);
  r.interact();
  expect(r.live).toBe(true);
  tick(r, 30);
  r.interact();
  expect(r.enemies[0].until).toBe(3);
});
it("apron can be removed manually and is discarded by a skill", () => {
  for (const skill of [true, false]) {
    const r = new Round(0, 1);
    r.cast = [make(7, start)];
    r.interact();
    expect(r.apron).toBe(5);
    if (skill) r.skill();
    else r.interact();
    expect(r.apron).toBe(0);
  }
});
it("events trigger at 18 and 42 seconds with no repeats", () => {
  const r = new Round(2, 2);
  r.enemies.forEach((e) => (e.until = 100));
  tick(r, 1081);
  const first = r.event;
  expect(first).toBeGreaterThanOrEqual(0);
  tick(r, 1440);
  expect(r.event).not.toBe(first);
  expect(r.fired).toBe(2);
});
it("same seed reproduces cast and event order", () => {
  const a = new Round(0, 1, 123),
    b = new Round(0, 1, 123);
  expect(a.queue).toEqual(b.queue);
  expect(a.cast.map((n) => n.id)).toEqual(b.cast.map((n) => n.id));
});
it("first capture rescues once and a later capture ends the run", () => {
  const r = new Round(0, 0, 1);
  r.t = 3;
  r.enemies = [make(9, start), make(10, start)];
  tick(r, 1);
  expect(r.rescued).toBe(true);
  expect(r.end).toBe("");
  for (const e of r.enemies) expect(e.until).toBeGreaterThan(r.t);
  r.enemies.forEach((e) => {
    e.x = r.p.x;
    e.y = r.p.y;
    e.until = 0;
  });
  tick(r, 1);
  expect(r.end).toBe("");
  r.t = r.rescueUntil + 0.01;
  r.enemies.forEach((e) => {
    e.x = r.p.x;
    e.y = r.p.y;
  });
  tick(r, 1);
  expect(r.end).toBe("lose");
});
it("protected collisions do not consume the rescue", () => {
  const r = new Round(0, 0, 1);
  r.t = 3;
  r.dash = 10;
  r.enemies = [make(9, start)];
  tick(r, 1);
  expect(r.rescued).toBe(false);
});
it("combo applies only to microphones and fruit and expires", () => {
  const r = new Round(0, 0, 1);
  r.enemies = [];
  for (const id of [12, 13, 12]) {
    r.items = [make(id, cell(r.p))];
    tick(r, 1);
  }
  expect(r.points).toBe(200 + 150 + 400);
  expect(r.combo).toBe(3);
  const deadline = r.comboUntil;
  r.items = [make(14, cell(r.p))];
  tick(r, 1);
  expect(r.comboUntil).toBe(deadline);
  tick(r, 481);
  expect(r.combo).toBe(0);
  r.items = [make(13, cell(r.p))];
  tick(r, 1);
  expect(r.points).toBe(850);
  expect(r.combo).toBe(1);
});
it("doorway guide follows accessible route and updates after a detour", () => {
  const r = new Round(0, 0, 3);
  expect(r.guide).not.toBeNull();
  expect(r.route).toContain(cell(r.guide!));
  expect(r.walls.has(cell(r.guide!))).toBe(false);
  r.p.x -= 2;
  r.updateGuide();
  expect(r.route).toEqual(path(r.walls, cell(r.p), exit));
});
it("corner assist fits a staff doorway without entering walls", () => {
  const r = new Round(0, 0, 1);
  r.enemies = [];
  r.items = [];
  r.p.x = 17.34;
  r.p.y = 19;
  tick(r, 45, 0, -1);
  expect(r.p.y).toBeLessThan(18);
  expect(r.walls.has(cell(r.p))).toBe(false);
});
describe("seeded complete runs with active pursuers", () => {
  for (let map = 0; map < 3; map++)
    for (let hero = 0; hero < 3; hero++) {
      it(`escapes map ${map} hero ${hero}`, () => {
        const r = new Round(hero, map, [19, 4, 2][map]);
        const way = path(r.walls, start, exit);
        for (const i of way) {
          const destination = xy(i);
          for (
            let frame = 0;
            frame < 100 && !r.end && dist(destination, r.p) > 0.06;
            frame++
          ) {
            if (r.near && [3, 4, 7, 8].includes(r.near.id) && r.apron <= r.t)
              r.interact();
            if (
              !r.used &&
              r.rescueUntil <= r.t &&
              r.enemies.some(
                (e) => e.active && e.until <= r.t && dist(e, r.p) < 1.4,
              )
            )
              r.skill();
            const dx = destination.x - r.p.x,
              dy = destination.y - r.p.y;
            r.step(
              1 / 60,
              Math.abs(dx) > 0.05 ? Math.sign(dx) : 0,
              Math.abs(dy) > 0.05 ? Math.sign(dy) : 0,
            );
          }
          if (r.end) break;
        }
        expect(
          r.end,
          `${r.reason} at ${r.t.toFixed(1)} y=${r.p.y.toFixed(1)}`,
        ).toBe("win");
        expect(r.t).toBeLessThanOrEqual(100);
      });
    }
});
import { joke, dialogueCount } from "./src/dialogue";
it("cycles distinct punchlines without adjacent repeats", () => {
  expect(dialogueCount).toBeGreaterThanOrEqual(120);
  const lines = Array.from({ length: 8 }, () => joke("npc3"));
  expect(new Set(lines.slice(0, 4)).size).toBe(4);
  expect(lines[4]).not.toBe(lines[3]);
});
it("Hân replaces the slipper without granting another rescue", () => {
  const r = new Round(0, 0, 1);
  r.t = 3;
  r.enemies = [make(9, start)];
  tick(r, 1);
  expect(r.droppedShoe).toBeTruthy();
  r.cast = [make(3, start)];
  r.interact();
  expect(r.missingShoe).toBe(false);
  expect(r.droppedShoe).toBeNull();
  expect(r.rescued).toBe(true);
  expect(r.shoe).toBeCloseTo(r.t + 6);
});
it("every venue has two detours reachable within the combo window", () => {
  for (let map = 0; map < 3; map++) {
    const r = new Round(0, map, 1);
    for (const [a, b, c] of [
      [0, 1, 4],
      [6, 7, 10],
    ]) {
      const [x, y, z] = [a, b, c].map((i) => cell(r.items[i]));
      expect(r.route.includes(y)).toBe(false);
      for (const [u, v] of [
        [x, y],
        [y, z],
      ]) {
        const d = path(r.walls, u, v).length;
        expect(d).toBeGreaterThan(0);
        expect(d / 3.35).toBeLessThan(8);
      }
    }
  }
});
for (let id = 6; id < 12; id++)
  it("new event " + id + " affects actors and expires", () => {
    const r = new Round(0, 0, 2);
    r.enemies[0] = make(9, start - 3);
    r.fire(id);
    const boss = r.enemies[0];
    tick(r, 12);
    if (id === 6) expect(boss.until).toBe(3);
    if (id === 7) expect(r.apron).toBe(4);
    if (id === 8) expect(boss.x - 9).toBeCloseTo(0.6 * 2.97 * 0.2);
    if (id === 9) expect(boss.until).toBe(4);
    if (id === 10) {
      expect(r.points).toBe(50);
      expect(r.caps.length).toBe(3);
    }
    if (id === 11) expect(boss.x).toBe(9);
    r.enemies.forEach((e) => (e.until = 10));
    tick(r, 300);
    expect(r.event).toBe(-1);
    expect(r.caps.length).toBe(0);
  });

it("original events change sight, guest movement, inertia, calls, tempo and AI", () => {
  const startEvent = (id: number) => {
    const r = new Round(0, 0, 91);
    r.cast = [];
    r.items = [];
    r.enemies = [make(9, start - 5)];
    r.fire(id);
    return r;
  };
  const dark = startEvent(0);
  dark.t = 1;
  tick(dark, 1);
  expect(dark.enemies[0].target).not.toBe(start);
  const party = startEvent(1);
  const x = party.guest.x;
  tick(party, 10);
  expect(party.guest.x).toBeGreaterThan(x);
  const floor = startEvent(2);
  tick(floor, 20, 1);
  const before = floor.p.x;
  tick(floor, 1);
  expect(floor.p.x).toBeGreaterThan(before);
  const call = startEvent(3);
  expect(call.until).toBe(3);
  const fast = startEvent(4);
  tick(fast, 12, 1);
  expect(fast.p.x - 12).toBeCloseTo(0.2 * 3.35 * 1.25);
  const check = startEvent(5);
  tick(check, 30);
  expect(cell(check.enemies[0])).toBe(start - 5);
});
it("duet separates singers, trolley rides horizontally and receipt stalls a pursuer", () => {
  const meet = (id: number) => {
    const r = new Round(1, 1, 22);
    r.cast = [make(id, start)];
    r.enemies = [make(9, start + 1)];
    r.interact();
    return r;
  };
  const duet = meet(5);
  expect(duet.sing).toBe(1);
  tick(duet, 61);
  expect(dist(duet.enemies[0], duet.p)).toBeGreaterThan(2);
  const cart = meet(6);
  tick(cart, 30);
  expect(cart.p.y).toBe(81);
  expect(cart.p.x).toBeLessThan(12);
  const paper = meet(8);
  tick(paper, 60);
  expect(paper.paper).toBe(3);
  expect(cell(paper.enemies[0])).toBe(start + 1);
});

it("x2 combo recharges a spent skill once and emits FX events", () => {
  const r = new Round(0, 0, 7);
  r.enemies = [];
  r.skill();
  expect(r.used).toBe(true);
  expect(r.skillReady).toBe(false);
  const fx1 = r.drainFX();
  expect(fx1.some((e) => e.kind === "hitstop")).toBe(true);
  expect(fx1.some((e) => e.kind === "bubble")).toBe(true);
  for (const id of [12, 13, 12]) {
    r.items = [make(id, cell(r.p))];
    tick(r, 1);
  }
  expect(r.combo).toBe(3);
  expect(r.skillReady).toBe(true);
  expect(r.skillRecharged).toBe(true);
  r.skill();
  expect(r.skillReady).toBe(false);
  // A second x2 pickup does not recharge again.
  r.items = [make(12, cell(r.p))];
  tick(r, 1);
  expect(r.skillReady).toBe(false);
});

it("guard flashlight cone triggers whistle alert and accountant receipt trap slows player", () => {
  const r = new Round(0, 0, 5);
  r.cast = [];
  r.items = [];
  r.enemies[0] = make(9, 1 * W + 1);
  r.enemies[1] = make(10, start - 3);
  r.enemies[1].active = true;
  r.enemies[1].dir = 1;
  r.enemies[2] = make(11, start + 2);
  r.enemies[2].active = true;
  expect(r.guardSees(r.enemies[1], r.p)).toBe(true);
  tick(r, 2);
  expect(r.guardAlertUntil).toBeGreaterThan(r.t);
  expect(r.spot).toBeGreaterThan(r.t);
  // Accountant receipt tripwire slows movement when standing on it.
  r.billTrap = { x: r.p.x, y: r.p.y };
  r.billTrapUntil = r.t + 3;
  const x0 = r.p.x;
  tick(r, 12, 1, 0);
  expect(r.p.x - x0).toBeCloseTo(0.2 * 3.35 * 0.65, 1);
});

it("dailyChallenge is deterministic per date and clubBills has three tiers", () => {
  const a = dailyChallenge(new Date(2026, 11, 12, 8, 0));
  const b = dailyChallenge(new Date(2026, 11, 12, 22, 0));
  expect(a).toEqual(b);
  expect(a.map).toBeGreaterThanOrEqual(0);
  expect(a.map).toBeLessThan(3);
  expect(clubBills).toHaveLength(3);
});
