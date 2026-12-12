import Phaser from "phaser";
import "@fontsource/bungee/400.css";
import "@fontsource/be-vietnam-pro/800.css";
import "./style.css";
import { person, room, costume, furniture } from "./art";
import {
  Round,
  interior,
  xy,
  W,
  H,
  names,
  skills,
  lines,
  medals,
  rules,
  actions,
  events,
  type Actor,
} from "./sim";
const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const menu = $("main"),
  modal = $<HTMLDialogElement>("dialog");
const btn = (id: string, label: string, cl = "") =>
  `<button id="${id}" class="${cl}">${label}</button>`;
const click = (id: string, fn: () => void) => ($("#" + id).onclick = fn);
const img = (i: number) => `<img alt="" draggable="false" src="${person(i)}">`;
const icon = (d: string) =>
  `<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
const volume = () =>
  icon(
    "M3 9H7L12 5V19L7 15H3Z " +
      (muted ? "M16 9l6 6m0-6l-6 6" : "M16 8Q20 12 16 16M19 5Q26 12 19 19"),
  );
let audio: AudioContext | undefined,
  muted = false,
  hero = 0,
  inGame = false,
  paused = false,
  serial = 0,
  round: Round,
  scene: Club,
  beat = 0;
let save = {
  scores: [] as { hero: number; points: number; time: number }[],
  won: [] as number[],
  badges: [] as number[],
  loss: 0,
  muted: false,
};
try {
  Object.assign(save, JSON.parse(localStorage.ktv_v2 || "{}"));
  muted = save.muted;
} catch {}
function persist() {
  try {
    save.muted = muted;
    localStorage.ktv_v2 = JSON.stringify(save);
  } catch {}
}
function tone(
  hz: number,
  len = 0.12,
  vol = 0.065,
  delay = 0,
  type: OscillatorType = "triangle",
) {
  if (!audio || muted) return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime + delay;
  osc.type = type;
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(t);
  osc.stop(t + len);
}
function sound(s: string) {
  const ns: Record<string, number[]> = {
    ding: [660, 990],
    event: [440, 330, 550],
    skill: [330, 550, 660, 880, 1100],
    win: [392, 494, 587, 784, 988],
    lose: [330, 311, 294, 146],
    bill: [180, 220, 250, 270, 300, 340, 380, 400],
  };
  ns[s]?.forEach((n, i) =>
    tone(
      n,
      0.23,
      0.1,
      i * (s === "bill" ? 0.045 : 0.095),
      s === "bill" ? "sawtooth" : "triangle",
    ),
  );
}
function audioOn() {
  audio ??= new AudioContext();
  void audio.resume();
}
function mute() {
  audioOn();
  muted = !muted;
  persist();
  $("#sound").innerHTML = volume();
  tone(700);
}
const mapNames = ["Kim Cương", "Thiên Đường", "Hoàng Gia"];
function dialog(title: string, s: string) {
  modal.innerHTML = "<h2>" + title + "</h2>" + s + btn("close", "Đóng", "go");
  modal.showModal();
  click("close", () => modal.close());
}
function trophy() {
  dialog(
    "Bảng vàng",
    save.scores
      .map(
        (r, i) =>
          `<p>#${i + 1}　${names[r.hero]} · ${r.time}s <b>${r.points} đ</b></p>`,
      )
      .join("") || "<p>Chưa ai thoát được!</p>",
  );
  modal
    .querySelector("button")!
    .insertAdjacentHTML(
      "beforebegin",
      "<h3>Thành tích · " +
        save.badges.length +
        "/7</h3>" +
        medals
          .map(
            (v, i) =>
              `<p>${save.badges.includes(i) ? "★" : "☆"} ${v}<small>${rules[i]}</small></p>`,
          )
          .join(""),
    );
}
function lobby() {
  inGame = false;
  serial++;
  scene?.scene.pause();
  menu.innerHTML = `<section id="lobby">
 <div class="back" style="background-image:url('${room()}')"></div>
 <nav>${btn("record", icon("M6 3H18V9Q18 15 12 15Q6 15 6 9ZM6 5H2Q2 12 7 11M18 5H22Q22 12 17 11M12 15V20M7 21H17") + "<span>Bảng vàng</span>")}<aside>${btn("help", "?")}${btn("sound", volume())}</aside></nav>
 <header><i>★ KTV ★</i><h1>Đại Đào Thoát</h1><strong>HÓA ĐƠN 18.680.000Đ　 /　 VÍ 47.000Đ</strong></header>
 <div class="select"><em>CHỌN ĐẠI GIA</em></div>
 <div class="trio">${skills.map((s, i) => `<button id="pick${i}" class="pick"><div class="crew">${img(3 + 2 * i)}${img(4 + 2 * i)}${img(i)}</div><div class="tag"><b>${names[i]}</b><span>${s}</span></div></button>`).join("")}</div>
 <footer><div id="desc"></div>${btn("start", "Chạy ngay ▶", "go")}</footer></section>`;
  function select(i: number) {
    hero = i;
    skills.forEach((_, j) =>
      $("#pick" + j).setAttribute("aria-pressed", String(i === j)),
    );
    $("#desc").innerHTML =
      "“" +
      lines[i] +
      "” <span>" +
      [
        "Tăng tốc 80% và né bắt 4 giây",
        "Choáng quản lý 4s, người gần 2s",
        "Dụ cả đội đuổi theo tiền 5 giây",
      ][i] +
      "</span>";
  }
  select(hero);
  skills.forEach((_, i) =>
    click("pick" + i, () => {
      select(i);
      tone(450 + i * 80);
    }),
  );
  click("record", trophy);
  click("sound", mute);
  click("start", intro);
  $("#sound").ariaLabel = "Âm thanh";
  $("#help").ariaLabel = "Hướng dẫn";
  click("help", () =>
    dialog(
      "Luật xù bill",
      `<p>Chạy lên cửa EXIT màu xanh trong 90 giây. Đừng để bị tóm! Theo dõi chấm vàng trên bản đồ.</p><p>Di chuyển bằng WASD, phím mũi tên hoặc cần ảo. Space tung chiêu một lần. E tương tác với chị em. Esc tạm dừng.</p><p>🎤 +200　🍉 +100　⚡ Tăng tốc<br>⏰ +5 giây　🍌 Trượt chân</p><p>Thắng +1.000 và 20 điểm mỗi giây còn lại. Kỷ lục lưu trên thiết bị này.</p>`,
    ),
  );
}
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
async function intro() {
  audioOn();
  sound("bill");
  const key = ++serial;
  menu.innerHTML = `<section class="cover"><article><h2>KTV • VIP 03</h2>Phòng VIP <b>2.500.000</b><br>Bia & đồ uống <b>5.400.000</b><br>6 dĩa trái cây <b>3.600.000</b><br>Phục vụ <b>6.000.000</b><br>Khăn lạnh <b>180.000</b><br>Phí hát quá dở <b>1.000.000</b><hr>THÀNH TIỀN <b>18.680.000đ</b><h2>Ủa, ai nói bao?!</h2></article>${btn("skip", "Bỏ qua ▶")}</section>`;
  click("skip", () => start());
  await wait(2400);
  for (let i = 3; i; i--) {
    if (serial !== key) return;
    $("article").innerHTML = "<h2>" + i + "</h2>";
    tone(750);
    await wait(550);
  }
  if (key === serial) start();
}
let joy = [0, 0],
  keys = new Set<string>();
function reset() {
  keys.clear();
  joy = [0, 0];
  const dot = $("#stick i");
  if (dot) dot.style.transform = "";
}
function pause(value: boolean) {
  if (!inGame || paused === value) return;
  paused = value;
  reset();
  $("#pauseLayer").hidden = !value;
  if (!value) audioOn();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause(true);
});
window.addEventListener("blur", () => pause(true));
window.addEventListener("keydown", (e) => {
  if (!inGame || e.repeat) return;
  if (e.key === "Escape") pause(!paused);
  if (paused) return;
  if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
  keys.add(e.code);
  if (e.code === "Space") round.skill();
  if (e.code === "KeyE") round.interact();
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
function start(map = Math.floor(Math.random() * 3)) {
  serial++;
  reset();
  paused = false;
  round = new Round(hero, map);
  round.sound = (s) => {
    sound(s);
    if (s === "skill")
      $("#boom").innerHTML = "<div>" + img(hero) + skills[hero] + "</div>";
  };
  menu.innerHTML = `<div id="hud"><canvas id="mini" width="75" height="255"></canvas><div id="top"><div id="stats"></div>${btn("sound", volume())}${btn("pause", "Ⅱ")}</div>
 <div id="toast"></div><div id="boom"></div><div id="call">Mẹ gọi video… ${btn("reject", "Từ chối")}</div>
 <div id="stick"><i></i></div>${btn("power", "")}${btn("use", "")}
 <div id="pauseLayer" class="cover" hidden><h2>Tạm dừng</h2>${btn("resume", "Chạy tiếp", "go")}${btn("back", "Về phòng VIP")}</div></div>`;
  click("sound", mute);
  click("pause", () => pause(true));
  click("resume", () => pause(false));
  click("back", lobby);
  $("#pause").ariaLabel = "Tạm dừng";
  $("#sound").ariaLabel = "Âm thanh";
  click("reject", () => {
    round.spot = round.t + 4;
    round.event = -1;
    sound("event");
    round.say("Mẹ gọi lại to hơn!");
  });
  $("#power").onpointerdown = (e) => {
    e.preventDefault();
    if (!paused) round.skill();
  };
  $("#use").onpointerdown = (e) => {
    e.preventDefault();
    if (!paused) round.interact();
  };
  const pad = $("#stick");
  let id = -1;
  pad.onpointerdown = (e) => {
    id = e.pointerId;
    pad.setPointerCapture(id);
    move(e);
  };
  function move(e: PointerEvent) {
    if (id !== e.pointerId || paused) return;
    const b = pad.getBoundingClientRect(),
      x = e.clientX - b.x - b.width / 2,
      y = e.clientY - b.y - b.height / 2,
      k = Math.max(Math.hypot(x, y), b.width * 0.32);
    joy = [x / k, y / k];
    $("#stick i").style.transform =
      "translate(" +
      joy[0] * b.width * 0.3 +
      "px," +
      joy[1] * b.width * 0.3 +
      "px)";
  }
  pad.onpointermove = move;
  pad.onlostpointercapture = () => {
    id = -1;
    reset();
  };
  beat = 0;
  scene.scene.resume();
  scene.mount();
  inGame = true;
  if (document.hidden) pause(true);
}
function finish() {
  inGame = false;
  scene.scene.pause();
  const r = round,
    win = r.end === "win",
    unlock: string[] = [];
  sound(r.end);
  if (win) {
    if (!save.won.includes(hero)) save.won.push(hero);
    save.scores.push({ hero, points: r.points, time: Math.round(r.t) });
    save.scores.sort((a, b) => b.points - a.points || a.time - b.time);
    save.scores.length = Math.min(5, save.scores.length);
  } else if (r.reason !== "Hết giờ") save.loss++;
  [
    win && r.shoe > r.t,
    win && r.apron > r.t,
    r.live,
    r.fruit === 4,
    win && !r.used,
    save.loss >= 10,
    save.won.length === 3,
  ].forEach((ok, i) => {
    if (ok && !save.badges.includes(i)) {
      save.badges.push(i);
      unlock.push(medals[i]);
    }
  });
  persist();
  const joke = [
    "🍽️ Còn 3.736 cái chén nữa là hết nợ.",
    "🎤 Ca sĩ thường trú. Khách đã về hết.",
    "🛵 Giữ xe 5.000đ. Còn 3.735 chiếc.",
  ][hero];
  menu.innerHTML = `<section class="cover result"><h2>${win ? "Xù thành công!" : r.reason}</h2><div class="finale">${img(hero)}${win ? img(8) + '<div class="qr">₫</div>' : ["🍽️", "🎤", "🛵"][hero]}</div>
 <strong>${win ? "“Anh ơi, anh để quên điện thoại!”<br>Thoát người. Chưa thoát bill." : joke}</strong>
 <p>${mapNames[r.map]} · ${Math.round(r.t)} giây · ${r.points} điểm</p>${unlock.length ? "★ " + unlock.join(" • ") : ""}
 ${btn("again", "Chơi lại ↻", "go")}${btn("home", "Đổi đại gia")}</section>`;
  click("again", () => start());
  click("home", lobby);
}
function set(id: string, s: string) {
  const el = $(id);
  if (el.textContent !== s) el.textContent = s;
}
function hud(r: Round) {
  const t = r.t,
    n = r.near;
  set(
    "#stats",
    Math.ceil(r.clock) +
      "s   ★ " +
      r.points +
      "   " +
      (r.apron > t
        ? "Thử việc"
        : r.p.y > 56
          ? "VIP"
          : r.p.y > 26
            ? "Hành lang"
            : "Sảnh"),
  );
  $("#stats").style.color = r.clock < 10 ? "#ff737b" : "white";
  $("#toast").classList.toggle("low", r.p.y < 6);
  set(
    "#toast",
    t < r.expire
      ? r.notice
      : r.event >= 0
        ? events[r.event]
        : n
          ? names[n.id]
          : r.clock < 10
            ? "CHẠY ĐI!!!"
            : "",
  );
  $("#call").hidden = r.event !== 3;
  set(
    "#power",
    r.used
      ? "Đã dùng"
      : ["⚡ Tăng tốc", "♫ Hét", "₫ Tung tiền"][hero] + " · Space",
  );
  $("#power").style.opacity = r.used ? ".4" : "1";
  $("#use").hidden = !n && r.apron <= t;
  set(
    "#use",
    (r.apron > t ? "Cởi tạp dề" : n ? actions[n.id - 3] : "") + " · E",
  );
  const g = $<HTMLCanvasElement>("#mini").getContext("2d")!;
  g.fillStyle = "#160f2b";
  g.fillRect(0, 0, 75, 255);
  g.fillStyle = "#885dab";
  for (const i of r.walls) g.fillRect((i % W) * 3, Math.floor(i / W) * 3, 3, 3);
  g.fillStyle = "#39e8ef";
  for (const a of r.cast)
    if (!a.used) g.fillRect(a.x * 3 - 1, a.y * 3 - 1, 5, 5);
  g.fillStyle = "#58ffbb";
  g.fillRect(30, 1, 15, 6);
  for (const a of [...r.enemies, r.p])
    if (a.active) {
      g.fillStyle = a === r.p ? "#ffdf38" : "#f65375";
      g.fillRect(a.x * 3 - 2, a.y * 3 - 2, 7, 7);
    }
}
const S = 56,
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const faces = new Map<string, HTMLImageElement>();
const glyph = ["🎤", "🍉", "⚡", "⏰", "🍌"];
class Club extends Phaser.Scene {
  cast = new Map<Actor, Phaser.GameObjects.Image>();
  fx!: Phaser.GameObjects.Graphics;
  decor!: Phaser.GameObjects.Graphics;
  last = -1;
  create() {
    scene = this;
    faces.forEach((im, key) => this.textures.addImage(key, im));
    lobby();
  }
  mount() {
    this.children.removeAll(true);
    this.cast.clear();
    this.last = -1;
    const r = round,
      c = this.cameras.main,
      props = interior(r.map);
    c.setBounds(-28, -28, W * S, H * S);
    const label = (
      x: number,
      y: number,
      str: string,
      size = 26,
      color = "#fff",
    ) =>
      this.add
        .text(x * S, y * S, str, {
          fontSize: size + "px",
          fontFamily: "Arial",
          fontStyle: "bold",
          color,
          stroke: "#190930",
          strokeThickness: 4,
        })
        .setOrigin(0.5);
    for (let k = 0; k < 14; k++) {
      const key = "floor" + k;
      if (this.textures.exists(key)) this.textures.remove(key);
      const tex = this.textures.createCanvas(key, W * S, 7 * S)!,
        g = tex.context;
      const tint = k < 4 ? "#185269" : k < 9 ? "#572684" : "#922169";
      for (let y = 0; y < (k === 13 ? 7 : 6); y++)
        for (let x = 0; x < W; x++) {
          const row = y + k * 6,
            block = r.walls.has(row * W + x);
          g.save();
          g.translate(x * S, y * S);
          g.fillStyle = (row + x) % 2 ? "#2b1c4c" : "#312154";
          g.fillRect(0, 0, S, S);
          if (row % 6 === 0 && !block) {
            g.fillStyle = "#2d6669";
            g.fillRect(0, 0, S, S);
            g.fillStyle = "#5bfbcc";
            g.beginPath();
            g.moveTo(13, 34);
            g.lineTo(28, 18);
            g.lineTo(43, 34);
            g.lineTo(28, 27);
            g.fill();
          }
          if (block && props.has(row * W + x)) {
            furniture(g, props.get(row * W + x)!, k < 4 ? 0 : k < 9 ? 1 : 2);
          } else if (block) {
            g.fillStyle = "#100d28";
            g.fillRect(0, 0, S, S);
            g.fillStyle = tint;
            g.fillRect(1, 3, S - 2, 36);
            g.fillStyle = "#322043";
            g.fillRect(3, 9, S - 6, 24);
            g.fillStyle = k < 4 ? "#66ffe0" : k < 9 ? "#c588ff" : "#ff73bc";
            g.shadowColor = g.fillStyle;
            g.shadowBlur = 9;
            g.fillRect(0, 4, S, 3);
            g.fillRect(2, 38, S - 4, 2);
            if (x % 7 === 2 && y === 0) {
              g.fillStyle = "#170e36";
              g.fillRect(1, 0, S - 2, S - 2);
              g.strokeStyle = "#ffcb62";
              g.strokeRect(4, 3, S - 8, S - 8);
              g.fillStyle = "#ffe492";
              g.font = "bold 16px Arial";
              g.fillText(String(101 + k * 3 + Math.floor(x / 7)), 14, 32);
            } else if ((x + k) % 6 === 0) {
              g.font = "bold 20px Arial";
              g.fillText("VIP", 10, 29);
            } else {
              g.font = "bold 22px Arial";
              g.fillText("♫", 17, 29);
            }
          } else if (x === 2 || x === 22) {
            g.fillStyle = "#774995";
            g.fillRect(24, 16, 8, 3);
            g.fillRect(24, 27, 8, 3);
          }
          g.restore();
        }
      tex.refresh();
      this.add.image(-28, (k * 6 - 0.5) * S, key).setOrigin(0);
    }
    for (let k = 0; k < 14; k++) {
      const y = k * 6 + 3;
      label(1, y, k % 2 ? "🛋️" : "🪴", 45);
      label(23, y, k % 2 ? "🔊" : "🛋️", 45);
      const door = Array.from({ length: 23 }, (_, i) => i + 1).filter(
        (x) => !r.walls.has((y - 3) * W + x),
      );
      const labelText =
        k === 0 ? "LỄ TÂN" : k < 4 ? "LOBBY" : k < 9 ? "KARAOKE" : "VIP";
      for (const x of [5, 19])
        label(
          x,
          y - 1,
          labelText +
            " " +
            (door.some((v) => Math.abs(x - v) < 4) ? "↑" : x === 5 ? "→" : "←"),
          18,
          "#a582bd",
        );
      if (k > 0)
        for (const x of door)
          if (!door.includes(x + 1) && !door.includes(x - 1))
            label(x, y - 3, "STAFF", 12, "#68ffda");
    }
    label(12, 1, "↗ EXIT ↖", 34, "#56ffb6");
    this.decor = this.add.graphics();
    for (const a of [...r.items, ...r.cast, ...r.enemies, r.p]) {
      if (a.id >= 12) {
        const el = label(a.x, a.y, glyph[a.id - 12], 32);
        el.setName("item" + a.home);
        continue;
      }
      const im = this.add
        .image(a.x * S, a.y * S, a.id + "-0")
        .setOrigin(0.5, 0.79)
        .setDisplaySize(57, 80);
      this.cast.set(a, im);
      if (a.id >= 3 && a.id < 9)
        label(a.x, a.y - 1.33, names[a.id], 15, "#ffe59f");
    }
    this.fx = this.add.graphics().setDepth(9000);
    this.cameras.main.startFollow(this.cast.get(r.p)!, true, 1, 1);
    this.resize();
    hud(r);
  }
  resize() {
    const c = this.cameras.main;
    c.setZoom(
      Math.max(
        0.6,
        Math.min(1.4, this.scale.width / 540, this.scale.height / 620),
      ),
    );
    c.setFollowOffset(0, 0);
  }
  update(_: number, ms: number) {
    if (!inGame || paused) return;
    const r = round,
      dt = Math.min(ms / 1000, 0.1),
      key = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
    const x = joy[0] + key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft"),
      y = joy[1] + key("KeyS", "ArrowDown") - key("KeyW", "ArrowUp");
    const count = Math.ceil(dt * 60);
    for (let i = 0; i < count; i++) r.step(dt / count, x, y);
    if (r.end) {
      finish();
      return;
    }
    const t = r.t,
      p = r.p,
      g = this.decor.clear(),
      fx = this.fx.clear();
    if (t > beat || beat > t + 1) {
      beat = t + (r.clock < 10 ? 0.14 : r.event === 4 ? 0.16 : 0.23);
      const i = Math.floor(t * 4) % 8;
      tone([110, 165, 220, 330, 130, 196, 262, 196][i], 0.16, 0.044);
      if (i % 2 === 0) tone(64, 0.19, 0.09, 0, "sine");
      if (p.moving && r.shoe > t) tone(190, 0.08, 0.15, 0, "square");
    }
    for (const a of r.items) {
      const el = this.children.getByName("item" + a.home)!;
      el.setActive(!a.used);
      (el as Phaser.GameObjects.Text).setVisible(!a.used);
    }
    for (const [a, im] of this.cast) {
      const X = a.x * S,
        Y = a.y * S,
        foe = a.id >= 9;
      im.setVisible(a.active);
      if (!a.active) continue;
      const frame =
        a.moving && !reduced ? (Math.floor(t * 10) % 2 ? 1 : -1) : 0;
      im.setTexture(a.id + "-" + frame)
        .setPosition(X, Y + frame * 2)
        .setFlipX(a.dir < 0)
        .setDepth(100 + Y);
      im.setAlpha(a.used ? 0.45 : 1).setAngle(a === p && r.slide > t ? 65 : 0);
      g.fillStyle(0x11081e, 0.6).fillEllipse(X, Y + 8, 54, 22);
      g.lineStyle(
        3,
        a === p ? 0xffdc46 : foe ? 0xff395e : 0x41eed2,
        0.9,
      ).strokeEllipse(X, Y + 8, 52, 21);
      if (a === p)
        fx.fillStyle(0xffdf45).fillTriangle(
          X - 9,
          Y - 84,
          X + 9,
          Y - 84,
          X,
          Y - 72,
        );
      if (foe) {
        fx.fillStyle(a.until > t ? 0xffe257 : 0xff3553)
          .fillRoundedRect(X - 4, Y - 87, 8, 14, 3)
          .fillCircle(X, Y - 67, 4);
        if (a.until > t) im.setAngle(Math.sin(t * 18) * 12);
        else im.setAngle(0);
      }
      if (a === p && p.moving && !reduced) {
        for (let j = 0; j < 3; j++)
          g.fillStyle(r.dash > t ? 0xffde4f : 0xffe1fa, 0.34).fillCircle(
            X - p.dir * (12 + ((t * 110 + j * 8) % 24)),
            Y + 7 - j * 4,
            4 - j,
          );
      }
      if (a.id === 4 && !a.used)
        g.fillStyle(0xff6ca2, 0.23).fillTriangle(
          X,
          Y,
          X - 4 * S,
          Y + 4 * S,
          X + 4 * S,
          Y + 4 * S,
        );
      if (a.id === 6 && !a.used) {
        const dir = p.x < 12 ? 1 : -1;
        g.lineStyle(4, 0xffd75b, 0.55).lineBetween(
          X,
          Y + 10,
          X + dir * 8 * S,
          Y + 10,
        );
        for (let i = 1; i < 9; i++)
          g.fillStyle(0xffd75b, 0.8).fillTriangle(
            X + dir * i * S,
            Y,
            X + dir * i * S,
            Y + 20,
            X + dir * (i * S + 12),
            Y + 10,
          );
      }
    }
    if (r.shoe > t)
      fx.fillStyle(0xffe720)
        .fillRoundedRect(p.x * S - 16, p.y * S + 8, 13, 7, 3)
        .fillRoundedRect(p.x * S + 2, p.y * S + 8, 13, 7, 3);
    if (r.apron > t)
      fx.fillStyle(0xffefd6).fillRect(p.x * S - 14, p.y * S - 17, 28, 23);
    if (r.ride > t)
      fx.fillStyle(0xff5658)
        .fillRoundedRect(p.x * S - 37, p.y * S - 8, 74, 24, 7)
        .fillStyle(0x121025)
        .fillCircle(p.x * S - 23, p.y * S + 18, 8)
        .fillCircle(p.x * S + 23, p.y * S + 18, 8);
    if (r.ride > t) {
      for (let j = 0; j < 6; j++)
        fx.fillStyle([0xffd953, 0xff638d, 0x67e559][j % 3]).fillCircle(
          p.x * S - 30 + 12 * j,
          p.y * S - 10 - 6 * Math.sin(t * 15 + j),
          7,
        );
    }
    if (r.paper > t) {
      const b = xy(r.bar);
      g.fillStyle(0xfff2ca).fillRect(b.x * S - 82, b.y * S, 164, 13);
    }
    if (r.lure > t) {
      const b = xy(r.money);
      for (let j = 0; j < 12; j++)
        g.fillStyle(0x65ef7c).fillRect(
          b.x * S + 45 * Math.sin(j * 4),
          b.y * S + Math.cos(j) * 42,
          19,
          10,
        );
    }
    if (r.party)
      for (let j = -1; j <= 1; j++)
        g.fillStyle(0xff77cc)
          .fillCircle((r.guest.x + j) * S, r.guest.y * S, 22)
          .fillStyle(0xffca51)
          .fillTriangle(
            (r.guest.x + j) * S - 14,
            r.guest.y * S - 16,
            (r.guest.x + j) * S + 14,
            r.guest.y * S - 16,
            (r.guest.x + j) * S,
            r.guest.y * S - 50,
          );
    if (r.event === 0) {
      const X = p.x * S,
        Y = p.y * S;
      fx.fillStyle(0x07061e, 0.93);
      fx.fillRect(X - 3000, Y - 3150, 6000, 3000).fillRect(
        X - 3000,
        Y + 150,
        6000,
        3000,
      );
      fx.fillRect(X - 3150, Y - 150, 3000, 300).fillRect(
        X + 150,
        Y - 150,
        3000,
        300,
      );
    }
    if (r.event === 4 || r.event === 2)
      g.fillStyle(r.event === 2 ? 0x5eefff : 0xff409c, 0.12).fillRect(
        -28,
        -28,
        W * S,
        H * S,
      );
    if (t - this.last > 0.08) {
      hud(r);
      this.last = t;
    }
  }
}
async function init() {
  await costume();
  await Promise.all(
    Array.from({ length: 36 }, async (_, k) => {
      const i = Math.floor(k / 3),
        f = (k % 3) - 1,
        im = new Image();
      im.src = person(i, f);
      await im.decode();
      faces.set(i + "-" + f, im);
    }),
  );
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game",
    backgroundColor: "#100a26",
    scene: Club,
    scale: { mode: Phaser.Scale.RESIZE },
    audio: { noAudio: true },
    banner: false,
  });
  game.scale.on("resize", () => {
    if (inGame) scene.resize();
  });
  if (import.meta.env.DEV)
    Object.assign(window, {
      debugKTV: {
        start,
        get round() {
          return round;
        },
        get fps() {
          return game.loop.actualFps;
        },
      },
    });
}
init().catch((e) => {
  menu.textContent = "Không tải được nhân vật. Hãy tải lại trang.";
  console.error(e);
});
