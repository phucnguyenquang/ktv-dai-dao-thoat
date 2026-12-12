export const names = [
  "Phúc",
  "Gà",
  "Bon",
  "Hân Giữ Dép",
  "My Livestream",
  "Đào Auto-Tune",
  "Nhi Xe Đẩy",
  "Vy Chấm Công",
  "Linh Chốt Bill",
  "Quản lý",
  "Bảo vệ",
  "Kế toán trưởng",
];
export const skills = [
  "Đại gia tốc độ",
  "Giọng ca hủy diệt",
  "Mưa tiền âm phủ",
];
export const lines = [
  "Anh ra xe lấy ví!",
  "Cho anh hát nốt bài!",
  "Tiền với anh chỉ là giấy!",
];
export const actions = [
  "Đổi dép",
  "Lên hình",
  "Hát bè",
  "Lên xe",
  "Chấm công",
  "Kéo bill",
];
export const events = [
  "Cúp điện!",
  "Sinh nhật phòng bên",
  "Sàn vừa lau",
  "Mẹ gọi video",
  "Remix căng cực",
  "Chủ quán kiểm tra",
  "Chú Bảy giành mic",
  "Alo, anh đang họp",
  "Hết pin micro",
  "Ai chèn bài tao?",
  "Khui bia trúng thưởng",
  "Một bài cuối thôi",
];
export const medals = [
  "Đại gia chân đất",
  "Nhân viên xuất sắc",
  "Người nổi tiếng",
  "Vua trái cây",
  "Nghèo nhưng có bản lĩnh",
  "Khách hàng thân thiết",
  "Huyền thoại xù bill",
];
export const rules = [
  "Thoát khi mang dép",
  "Thoát khi mặc tạp dề",
  "Kéo quản lý vào livestream",
  "Nhặt hết trái cây",
  "Thắng không dùng chiêu",
  "Bị bắt 10 lần",
  "Thắng với cả ba anh",
];
export const clubBills = [18_680_000, 28_880_000, 48_680_000];
export function dailyChallenge(date = new Date()) {
  const y = date.getFullYear(),
    m = date.getMonth() + 1,
    d = date.getDate();
  const key = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  let h = 2166136261;
  for (let i = 0; i < key.length; i++)
    h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  const seed = (h >>> 0) || 1;
  return { key, seed, map: seed % 3 };
}
export type SimFX =
  | { kind: "popup"; x: number; y: number; text: string; color: string }
  | { kind: "bubble"; actorId: number; text: string; color?: string }
  | { kind: "burst"; x: number; y: number; color: number; count?: number }
  | { kind: "wave"; x: number; y: number; color: number; radius: number }
  | { kind: "shake"; power: number; ms: number }
  | { kind: "hitstop"; ms: number };
export const W = 25,
  H = 85,
  exit = 37,
  start = 81 * W + 12;
export const xy = (i: number) => ({ x: i % W, y: Math.floor(i / W) });
export type P = ReturnType<typeof xy>;
export const cell = (p: P) => Math.round(p.x) + W * Math.round(p.y);
export const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
export function shuffle<T>(a: T[], random = Math.random) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function interior(m: number) {
  const objects = new Map<number, number>();
  for (let k = 0; k < 14; k++) {
    const y = 6 * k;
    const left = (m + k) % 2 === 0;
    const x = left ? 6 : 16;
    objects.set((y + 5) * W + x, 0);
    objects.set((y + 5) * W + x + 1, 0);
    objects.set((y + 5) * W + x + 2, 1);
    objects.set((y + 1) * W + (left ? 17 : 7), 2);
    objects.set((y + 1) * W + (left ? 18 : 8), 3);
  }
  return objects;
}
export function layout(m: number) {
  const walls = new Set<number>();
  const gaps = [
    [4, 20, 7, 17, 3, 19, 5, 21, 7, 16, 3, 20, 5],
    [20, 6, 16, 3, 19, 7, 21, 4, 16, 6, 20, 3, 17],
    [6, 16, 3, 21, 8, 18, 4, 15, 3, 20, 6, 19, 4],
  ][m];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = Math.floor(y / 6) - 1,
        g = gaps[k],
        r = y % 6;
      const divider = r === 0 && y < 80 && Math.abs(x - g) > 1;
      const partition =
        y > 6 &&
        y < 78 &&
        x === 10 + ((k * 7 + m * 3) % 6) &&
        (k % 2 ? r <= 2 : r >= 4);
      if (
        !x ||
        !y ||
        x === W - 1 ||
        y === H - 1 ||
        divider ||
        partition ||
        ((x === 1 || x === 23) && r === 3)
      )
        walls.add(y * W + x);
    }
  // Two narrow staff doors, on different floors in each club.
  for (const k of [2 + m, 9 + m]) {
    const col = gaps[k] < 12 ? 17 : 7;
    walls.delete((k + 1) * 6 * W + col);
  }
  for (const i of interior(m).keys())
    if (walls.has(i + (Math.floor(i / W) % 6 === 1 ? -W : W))) walls.add(i);
  return walls;
}
export function path(w: Set<number>, from: number, to: number) {
  if (from === to) return [];
  const fringe = [from],
    cost = new Map([[from, 0]]),
    prev = new Map<number, number>(),
    goal = xy(to);
  const rank = (i: number) =>
    cost.get(i)! +
    Math.abs((i % W) - goal.x) +
    Math.abs(Math.floor(i / W) - goal.y);
  while (fringe.length) {
    let j = 0;
    for (let k = 1; k < fringe.length; k++)
      if (rank(fringe[k]) < rank(fringe[j])) j = k;
    const n = fringe.splice(j, 1)[0];
    if (n === to) {
      const result = [];
      for (let i = n; i !== from; i = prev.get(i)!) result.unshift(i);
      return result;
    }
    for (const i of [n - W, n - 1, n + 1, n + W]) {
      const d = cost.get(n)! + 1;
      if (i < 0 || i >= W * H || w.has(i) || d >= (cost.get(i) ?? Infinity))
        continue;
      cost.set(i, d);
      prev.set(i, n);
      fringe.push(i);
    }
  }
  return [];
}
export const make = (id: number, i: number) => ({
  ...xy(i),
  id,
  until: 0,
  used: false,
  active: true,
  target: i,
  route: [] as number[],
  next: 0,
  home: i,
  dir: 1,
  moving: false,
});
export type Actor = ReturnType<typeof make>;
export class Round {
  walls: Set<number>;
  p: Actor;
  enemies: Actor[];
  cast: Actor[];
  items: Actor[];
  clock = 90;
  t = 0;
  points = 0;
  end = "";
  reason = "";
  used = false;
  skillReady = true;
  skillRecharged = false;
  live = false;
  fruit = 0;
  clocks = 0;
  boost = 0;
  shoe = 0;
  apron = 0;
  dash = 0;
  slide = 0;
  ride = 0;
  sing = 0;
  lure = 0;
  paper = 0;
  money = 0;
  bar = 0;
  bossLungeUntil = 0;
  bossLungeCd = 5;
  guardAlertUntil = 0;
  guardAlertCd = 0;
  billTrap: P | null = null;
  billTrapUntil = 0;
  billTrapCd = 0;
  fxQueue: SimFX[] = [];
  lastShout = 0;
  vx = 0;
  vy = 0;
  notice = "Tìm cửa EXIT phía trên!";
  expire = 4;
  event = -1;
  until = 0;
  queue: number[];
  readonly seed: number;
  private random: () => number;
  rescued = false;
  missingShoe = false;
  droppedShoe: P | null = null;
  caps: Actor[] = [];
  capsUntil = 0;
  rescueUntil = 0;
  combo = 0;
  comboUntil = 0;
  route: number[] = [];
  guide: P | null = null;
  private guideCell = -1;
  fired = 0;
  spot = 0;
  guest = xy(0);
  sound = (s: string) => {};
  cue = (key: string) => {};
  hero: number;
  map: number;
  constructor(
    hero: number,
    map: number,
    seed = Math.floor(Math.random() * 0xffffffff),
  ) {
    this.seed = seed >>> 0;
    let state = this.seed;
    this.random = () => {
      state = (state + 0x6d2b79f5) | 0;
      let z = Math.imul(state ^ (state >>> 15), 1 | state);
      z ^= z + Math.imul(z ^ (z >>> 7), 61 | z);
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
    this.queue = shuffle(
      Array.from({ length: 12 }, (_, i) => i),
      this.random,
    );
    this.hero = hero;
    this.map = map;
    this.walls = layout(map);
    this.p = make(hero, start);
    this.enemies = [
      make(9, 82 * W + 3),
      make(10, 39 * W + (map === 2 ? 20 : 6)),
      make(11, 3 * W + (map === 2 ? 21 : 5)),
    ];
    const picks = shuffle([3, 4, 5, 6, 7, 8], this.random);
    this.cast = [69, 39, 3].map((y, k) => make(picks[k], y * W + 12));
    this.items = Array.from({ length: 14 }, (_, k) =>
      make(
        [0, 1, 2, 4, 1, 3, 0, 1, 4, 2, 0, 1, 3, 0][k] + 12,
        (k * 6 + 3) * W + ((k + map) % 2 ? 7 : 17),
      ),
    );
    this.cast[1].x = 14;
    this.enemies.slice(1).forEach((e) => (e.active = false));
    this.updateGuide();
    // Two tempting trails branch off the escape route at their middle pickup.
    const trailSlots = [
      [0, 1, 4],
      [6, 7, 10],
    ];
    for (let chain = 0; chain < 2; chain++) {
      const base = Math.floor(this.route.length * [0.22, 0.58][chain]);
      trailSlots[chain].forEach((slot, i) => {
        let location = this.route[base + i * 7];
        if (i === 1) {
          const spur = [
            2,
            -2,
            2 * W,
            -2 * W,
            W + 1,
            W - 1,
            -W + 1,
            -W - 1,
            1,
            -1,
            W,
            -W,
          ]
            .map((d) => location + d)
            .find(
              (n) =>
                !this.walls.has(n) &&
                !this.route.includes(n) &&
                !this.items.some((a) => cell(a) === n) &&
                path(this.walls, location, n).length <= 2,
            );
          location = spur ?? location;
        }
        const destination = xy(location);
        Object.assign(this.items[slot], destination);
      });
    }
  }
  updateGuide() {
    const current = cell(this.p);
    if (this.guideCell === current) return;
    this.guideCell = current;
    // Reuse the suffix while following the same route. Replan only on a detour.
    const index = this.route.indexOf(current);
    this.route =
      index >= 0
        ? this.route.slice(index + 1)
        : path(this.walls, current, exit);
    const doorway = this.route.find((i) => {
      const q = xy(i);
      return q.y % 6 === 0 && q.y < this.p.y - 0.5;
    });
    this.guide = xy(doorway ?? exit);
  }
  say(s: string) {
    this.notice = s;
    this.expire = this.t + 2.3;
  }
  see(a: P, b: P) {
    const steps = Math.ceil(dist(a, b) * 4);
    for (let i = 1; i < steps; i++)
      if (
        this.walls.has(
          cell({
            x: a.x + ((b.x - a.x) * i) / steps,
            y: a.y + ((b.y - a.y) * i) / steps,
          }),
        )
      )
        return false;
    return true;
  }
  move(a: Actor, x: number, y: number) {
    const free = (x: number, y: number) =>
      [-0.28, 0.28].every((i) =>
        [-0.28, 0.28].every(
          (j) => !this.walls.has(cell({ x: x + i, y: y + j })),
        ),
      );
    const oldX = a.x,
      oldY = a.y;
    if (free(a.x + x, a.y)) a.x += x;
    if (free(a.x, a.y + y)) a.y += y;
    // A slight centering assist helps thumbs fit into a one-cell staff door.
    if (a === this.p && this.ride <= this.t) {
      const nudge = Math.min(0.12, Math.hypot(x, y));
      if (y && a.y === oldY && Math.abs(y) >= Math.abs(x)) {
        const center = Math.round(a.x),
          delta = center - a.x;
        if (Math.abs(delta) <= 0.38 && free(center, a.y + y)) {
          const nx = a.x + Math.sign(delta) * Math.min(Math.abs(delta), nudge);
          if (free(nx, a.y)) a.x = nx;
        }
      } else if (x && a.x === oldX && Math.abs(x) >= Math.abs(y)) {
        const center = Math.round(a.y),
          delta = center - a.y;
        if (Math.abs(delta) <= 0.38 && free(a.x + x, center)) {
          const ny = a.y + Math.sign(delta) * Math.min(Math.abs(delta), nudge);
          if (free(a.x, ny)) a.y = ny;
        }
      }
    }
    if (x) a.dir = Math.sign(x);
    a.moving = !!(x || y);
  }
  emit(e: SimFX) {
    this.fxQueue.push(e);
  }
  drainFX() {
    if (!this.fxQueue.length) return [];
    const out = this.fxQueue;
    this.fxQueue = [];
    return out;
  }
  guardSees(e: Actor, p: P) {
    if (!e.active || e.until > this.t) return false;
    const dx = p.x - e.x,
      dy = p.y - e.y;
    const facing = e.dir || 1;
    return (
      dx * facing > 0.2 &&
      dist(e, p) < 5.5 &&
      Math.abs(dy) < Math.max(0.9, Math.abs(dx) * 0.55) &&
      this.see(e, p)
    );
  }
  skill() {
    if (!this.skillReady || this.end || this.ride > this.t || this.sing > this.t)
      return;
    this.used = true;
    this.skillReady = false;
    this.apron = 0;
    this.sound("skill");
    this.say(lines[this.hero]);
    this.cue("skill");
    this.emit({ kind: "hitstop", ms: 65 });
    this.emit({ kind: "shake", power: 0.008, ms: 200 });
    this.emit({ kind: "bubble", actorId: this.hero, text: lines[this.hero], color: "#ffdf45" });
    if (!this.hero) {
      this.dash = this.t + 4;
      this.emit({ kind: "burst", x: this.p.x, y: this.p.y, color: 0xffdf45, count: 16 });
    }
    if (this.hero === 1) {
      this.enemies[0].until = Math.max(this.enemies[0].until, this.t + 4);
      for (const e of this.enemies.slice(1))
        if (dist(this.p, e) < 4) e.until = Math.max(e.until, this.t + 2);
      this.emit({ kind: "wave", x: this.p.x, y: this.p.y, color: 0x5ff6ff, radius: 4.2 });
      this.emit({ kind: "burst", x: this.p.x, y: this.p.y, color: 0xff62b6, count: 18 });
    }
    if (this.hero === 2) {
      this.money = cell(this.p);
      this.lure = this.t + 5;
      this.emit({ kind: "wave", x: this.p.x, y: this.p.y, color: 0x76f39c, radius: 3.4 });
      this.emit({ kind: "burst", x: this.p.x, y: this.p.y, color: 0x76f39c, count: 20 });
    }
  }
  get near() {
    return this.cast.find(
      (a) => !a.used && dist(a, this.p) < 1.9 && this.see(a, this.p),
    );
  }
  interact() {
    const n = this.near,
      t = this.t;
    if (this.apron > t) {
      this.apron = 0;
      return;
    }
    if (!n || this.slide > t || this.end || this.ride > t || this.sing > t)
      return;
    const boss = this.enemies[0];
    if (n.id === 4 && !this.frame(n, boss)) {
      this.say("Dụ quản lý vào khung hình!");
      return;
    }
    n.used = true;
    this.sound("ding");
    const npcLine = [
      "Dép này có tương lai!",
      "Anh quản lý ơi, cười!",
      "Chưa tới đoạn lên tông!",
      "Combo giao tận cổng!",
      "Chào nhân viên thử việc!",
      "Chạy đâu em in tới đó!",
    ][n.id - 3];
    this.say(npcLine);
    this.emit({ kind: "bubble", actorId: n.id, text: npcLine, color: "#6ef4dd" });
    this.emit({ kind: "burst", x: n.x, y: n.y, color: 0x6ef4dd, count: 12 });
    this.cue("npc" + n.id);
    switch (n.id) {
      case 3:
        this.shoe = t + 6;
        this.missingShoe = false;
        this.droppedShoe = null;
        break;
      case 4:
        this.live = true;
        boss.until = Math.max(boss.until, t + 3);
        break;
      case 5:
        this.sing = t + 1;
        break;
      case 6:
        this.p.y = n.y;
        this.ride = t + 1.25;
        this.p.dir = this.p.x < 12 ? 1 : -1;
        break;
      case 7:
        this.apron = t + 5;
        break;
      case 8:
        this.paper = t + 3;
        this.bar = cell(this.p);
        break;
    }
  }
  frame(n: P, p: P) {
    return (
      dist(n, p) < 6 &&
      p.y >= n.y &&
      Math.abs(p.x - n.x) < p.y - n.y + 0.8 &&
      this.see(n, p)
    );
  }
  get party() {
    return this.event === 1;
  }
  fire(id: number) {
    this.event = id;
    this.until = this.t + [5, 4, 6, 3, 5, 3, 3, 4, 4, 4, 5, 3][id];
    this.say(events[id]);
    this.cue("event" + id);
    this.sound("event");
    this.guest = { x: this.p.x - 4, y: this.p.y - 1 };
    if (id === 6)
      this.enemies[0].until = Math.max(this.enemies[0].until, this.until);
    if (id === 7) this.apron = Math.max(this.apron, this.until);
    if (id === 9) {
      this.guest = { x: this.p.x, y: this.p.y };
      for (const e of this.enemies)
        if (dist(e, this.guest) < 7 && this.see(e, this.guest))
          e.until = Math.max(e.until, this.until);
    }
    if (id === 10) {
      this.capsUntil = this.until;
      const origin = cell(this.p);
      const candidates = [
        origin,
        origin - 1,
        origin + 1,
        origin - W,
        origin + W,
        origin - W - 1,
        origin - W + 1,
      ];
      this.caps = candidates
        .filter(
          (i) =>
            !this.walls.has(i) &&
            (i === origin || path(this.walls, origin, i).length <= 3),
        )
        .slice(0, 3)
        .map((i) => make(17, i));
    }
  }
  step(dt: number, x: number, y: number) {
    if (this.end) return;
    this.t += dt;
    this.clock = Math.max(0, this.clock - dt);
    const t = this.t,
      p = this.p,
      boss = this.enemies[0];
    if (t > 90 + this.clocks * 5 || !this.clock) {
      this.end = "lose";
      this.reason = "Hết giờ";
      return;
    }
    if (t >= this.until) this.event = -1;
    if (this.combo && t > this.comboUntil) this.combo = 0;
    const next = [18, 42][this.fired];
    if (t >= next) this.fire(this.queue[this.fired++]);
    else if (t >= next - 2 && t - dt < next - 2)
      this.say("Sắp tới • " + events[this.queue[this.fired]]);
    if (this.party) this.guest.x += dt * 2.5;
    if (this.capsUntil <= t) this.caps = [];
    else
      for (const cap of this.caps)
        if (!cap.used && dist(cap, p) < 0.75) {
          cap.used = true;
          this.points += 50;
          this.sound("ding");
          this.say("Nắp chai may mắn +50");
          this.emit({ kind: "popup", x: cap.x, y: cap.y, text: "+50", color: "#ffdf55" });
          this.emit({ kind: "burst", x: cap.x, y: cap.y, color: 0xffdf55, count: 8 });
          this.cue("cap");
        }
    const remix = this.event === 4 ? 1.25 : 1;
    const speed =
      3.35 *
      remix *
      (this.apron > t
        ? 0.55
        : Math.max(
            this.dash > t ? 1.8 : 1,
            this.boost > t ? 1.4 : 1,
            this.shoe > t ? 1.2 : 1,
          ));
    let d = Math.max(1, Math.hypot(x, y));
    const f = this.event === 2 ? 1 - Math.exp(-dt * 4) : 1;
    this.vx += ((x / d) * speed - this.vx) * f;
    this.vy += ((y / d) * speed - this.vy) * f;
    if (this.ride > 0 && this.ride <= t) {
      this.ride = 0;
      this.say("Giao hàng thành công!");
      this.sound("ding");
    }
    if (this.sing > 0 && this.sing <= t) {
      this.sing = 0;
      this.sound("skill");
      this.emit({ kind: "wave", x: p.x, y: p.y, color: 0xff6ee7, radius: 3.5 });
      this.emit({ kind: "shake", power: 0.008, ms: 180 });
      const dx = Math.sign(boss.x - p.x) || 1;
      for (let i = 0; i < 15; i++) this.move(boss, dx * 0.2, 0);
      for (let i = 0; i < 5; i++) this.move(p, -dx * 0.2, 0);
      boss.next = 0;
      if (this.hero === 1) this.say("0 điểm! Xin tôn trọng tác giả.");
    }
    if (this.ride > t) this.move(p, p.dir * 8 * dt, 0);
    else if (this.sing > t || this.slide > t) this.move(p, 0, 0);
    else {
      const partySlow = this.party && dist(this.guest, p) < 1.6 ? 0.4 : 1;
      const trapSlow =
        this.billTrap &&
        this.billTrapUntil > t &&
        this.dash <= t &&
        dist(this.billTrap, p) < 1.05
          ? 0.65
          : 1;
      const slow = partySlow * trapSlow;
      this.move(p, this.vx * dt * slow, this.vy * dt * slow);
    }
    this.updateGuide();
    if (dist(p, xy(exit)) < 1) {
      this.end = "win";
      this.points += 1000 + Math.floor(this.clock) * 20;
      return;
    }
    for (const a of this.items)
      if (!a.used && dist(a, p) < 0.75) {
        a.used = true;
        this.sound("ding");
        this.say(
          [
            "Mic vàng +200",
            "Trái cây +100",
            "Tăng lực!",
            "Thêm 5 giây!",
            "Ai ăn chuối ở đây?!",
          ][a.id - 12],
        );
        this.cue("item" + a.id);
        if (a.id === 12 || a.id === 13) {
          this.combo = Math.min(3, this.combo + 1);
          this.comboUntil = t + 8;
          const gained = (a.id === 12 ? 200 : 100) * [1, 1.5, 2][this.combo - 1];
          this.points += gained;
          const mult = this.combo === 3 ? " ×2!" : this.combo === 2 ? " ×1,5!" : "";
          this.emit({
            kind: "popup",
            x: a.x,
            y: a.y,
            text: "+" + gained + mult,
            color: this.combo === 3 ? "#ff7ae2" : a.id === 12 ? "#ffdf45" : "#76f8a6",
          });
          this.emit({
            kind: "burst",
            x: a.x,
            y: a.y,
            color: a.id === 12 ? 0xffdf45 : 0xff6c8e,
            count: this.combo === 3 ? 14 : 9,
          });
          if (this.combo > 1) this.sound("combo");
          if (this.combo === 3 && !this.skillReady && !this.skillRecharged) {
            this.skillReady = true;
            this.skillRecharged = true;
            this.say("Cháy phố! Sạc đầy chiêu!");
            this.emit({
              kind: "popup",
              x: p.x,
              y: p.y - 0.8,
              text: "⚡ SẠC CHIÊU!",
              color: "#63fcff",
            });
            this.emit({ kind: "wave", x: p.x, y: p.y, color: 0x63fcff, radius: 2.2 });
          }
        }
        if (a.id === 13) {
          this.fruit++;
        }
        if (a.id === 14) {
          this.boost = t + 3;
          this.emit({ kind: "popup", x: a.x, y: a.y, text: "⚡ TĂNG TỐC!", color: "#63fcff" });
          this.emit({ kind: "burst", x: a.x, y: a.y, color: 0x63fcff, count: 12 });
        }
        if (a.id === 15 && this.clocks < 2) {
          this.clocks++;
          this.clock += 5;
          this.emit({ kind: "popup", x: a.x, y: a.y, text: "+5 GIÂY!", color: "#ffe578" });
          this.emit({ kind: "burst", x: a.x, y: a.y, color: 0xffe578, count: 10 });
        }
        if (a.id === 16) {
          this.slide = t + 0.7;
          this.emit({ kind: "popup", x: a.x, y: a.y, text: "TRƯỢT!", color: "#ffdf45" });
          this.emit({ kind: "shake", power: 0.006, ms: 160 });
        }
      }
    const flash = this.cast.some(
      (n) => n.id === 4 && !n.used && this.frame(n, p),
    );
    for (const [i, e] of this.enemies.entries()) {
      e.active = e.active || this.clock <= [100, 60, 30][i];
      e.moving = false;
      if (
        !e.active ||
        e.until > t ||
        this.event === 5 ||
        this.event === 11 ||
        (!i && t % 13 > 12)
      )
        continue;
      const visible =
        dist(p, e) < (this.event === 0 ? 3 : 10) && this.see(p, e);
      if (t >= e.next) {
        const old = e.target;
        e.next = t + 0.32;
        const chase =
          (visible || flash || this.shoe > t || this.spot > t) &&
          this.apron <= t;
        if (this.lure > t) e.target = this.money;
        else if (chase) e.target = cell(p);
        else if (i === 0 && this.apron <= t && t % 3 < 0.5) e.target = cell(p);
        else if (cell(e) === e.target)
          e.target =
            e.target === e.home
              ? e.home + (i === 2 ? (this.map === 2 ? -8 : 13) : 7)
              : e.home;
        if (this.walls.has(e.target)) e.target = e.home;
        if (old !== e.target && chase && t - this.lastShout > 9) {
          this.lastShout = t;
          const shout = shuffle(
            [
              "ANH CHƯA KÝ BILL!",
              "Còn tiền khăn lạnh!",
              "Nãy ai đòi khui thêm chai?",
              "Anh bảo anh quen chủ mà?",
            ],
            this.random,
          )[0];
          this.say(shout);
          this.emit({ kind: "bubble", actorId: e.id, text: shout, color: "#ff5c77" });
        }
        if (
          i === 0 &&
          chase &&
          visible &&
          t > this.bossLungeCd &&
          this.event !== 8 &&
          dist(p, e) < 5.5 &&
          dist(p, e) > 1.8
        ) {
          this.bossLungeUntil = t + 0.65;
          this.bossLungeCd = t + 7.5;
          this.emit({ kind: "bubble", actorId: e.id, text: "ĐỨNG LẠI!", color: "#ff5c77" });
        }
        if (i === 1 && this.apron <= t && this.guardSees(e, p) && t > this.guardAlertCd) {
          this.guardAlertUntil = t + 2.2;
          this.guardAlertCd = t + 7;
          this.spot = Math.max(this.spot, t + 3);
          this.sound("near");
          this.emit({ kind: "bubble", actorId: e.id, text: "CÒI BÁO ĐỘNG!", color: "#ffdf45" });
          this.emit({ kind: "wave", x: e.x, y: e.y, color: 0xffdf45, radius: 3 });
        }
        if (
          i === 2 &&
          chase &&
          t >= this.billTrapCd &&
          dist(p, e) < 4.5 &&
          dist(p, e) > 1.1
        ) {
          this.billTrap = { x: e.x, y: e.y };
          this.billTrapUntil = t + 3.2;
          this.billTrapCd = t + 8;
          this.emit({ kind: "bubble", actorId: e.id, text: "Ký bill đã!", color: "#fff1c2" });
        }
        if (old !== e.target && chase && this.lastShout === t)
          this.cue("enemy" + e.id);
        e.route = path(this.walls, cell(e), e.target);
        if (
          i === 1 &&
          e.route[0] &&
          Math.sign(xy(e.route[0]).x - e.x) === -e.dir &&
          Math.abs(xy(e.route[0]).x - e.x) > 0.5
        ) {
          e.until = t + 0.24;
          e.dir *= -1;
          continue;
        }
        if (
          e.route.length &&
          Math.abs(e.x - Math.round(e.x)) + Math.abs(e.y - Math.round(e.y)) >
            0.2
        ) {
          const v = xy(e.route[0]);
          if (
            (v.x === Math.round(e.x) && Math.abs(e.x - v.x) > 0.2) ||
            (v.y === Math.round(e.y) && Math.abs(e.y - v.y) > 0.2)
          )
            e.route.unshift(cell(e));
        }
      }
      const node = e.route[0],
        v = node ? xy(node) : xy(e.target);
      const len = dist(v, e),
        lunge = i === 0 && this.bossLungeUntil > t ? 1.22 : 1,
        speed =
          [2.97, 3.15, 2.3][i] *
          lunge *
          remix *
          (this.event === 8 ? 0.6 : 1) *
          (this.party && dist(this.guest, e) < 1.6 ? 0.3 : 1);
      if (len < 0.08) {
        if (node) e.route.shift();
      } else if (!(this.paper > t && dist(e, xy(this.bar)) < 1.6)) {
        const amt = Math.min(1, (dt * speed) / len);
        this.move(e, (v.x - e.x) * amt, (v.y - e.y) * amt);
      }
      if (
        dist(p, e) < 0.63 &&
        this.apron <= t &&
        this.ride <= t &&
        this.lure <= t &&
        this.dash <= t &&
        this.rescueUntil <= t &&
        t > 2
      ) {
        if (!this.rescued) {
          this.rescued = true;
          this.missingShoe = true;
          this.droppedShoe = { x: p.x, y: p.y };
          this.rescueUntil = t + 2.5;
          this.combo = 0;
          this.comboUntil = 0;
          // Stun all overlapping pursuers so one contact cannot consume two lives.
          for (const threat of this.enemies) {
            if (dist(threat, p) < 2) {
              threat.until = Math.max(threat.until, t + 1.5);
              const dx = threat.x - p.x,
                dy = threat.y - p.y;
              const length = Math.hypot(dx, dy) || 1;
              for (let k = 0; k < 8; k++)
                this.move(
                  threat,
                  ((dx || (!dy ? 1 : 0)) / length) * 0.12,
                  (dy / length) * 0.12,
                );
              threat.next = 0;
              threat.route = [];
            }
          }
          this.say("Dép ở lại. Người phải đi!");
          this.emit({ kind: "hitstop", ms: 85 });
          this.emit({ kind: "shake", power: 0.012, ms: 260 });
          this.emit({ kind: "wave", x: p.x, y: p.y, color: 0x69ffff, radius: 2.5 });
          this.emit({ kind: "burst", x: p.x, y: p.y, color: 0xffdf45, count: 16 });
          this.emit({ kind: "bubble", actorId: this.hero, text: "Rớt dép rồi!!", color: "#69ffff" });
          this.cue("rescue");
          this.sound("rescue");
        } else {
          this.end = "lose";
          this.reason = names[e.id] + " tóm được!";
          return;
        }
      }
    }
  }
}
