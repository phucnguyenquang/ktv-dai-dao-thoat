import { KTVAudio } from "./audio";
import { joke } from "./dialogue";
import Phaser from "phaser";
import "@fontsource/bungee/400.css";
import "@fontsource/be-vietnam-pro/800.css";
import "./style.css";
import {
  person,
  room,
  costume,
  drawClubTile,
  venueAccent,
  type Mood,
} from "./art";
import {
  Round,
  interior,
  xy,
  W,
  H,
  names,
  skills,
  dist,
  medals,
  rules,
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
const img = (i: number, mood: Mood = "normal", bare = false) =>
  `<img alt="" draggable="false" src="${person(i, 0, mood, bare)}">`;
const icon = (d: string) =>
  `<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
const volume = () =>
  icon(
    "M3 9H7L12 5V19L7 15H3Z " +
      (muted ? "M16 9l6 6m0-6l-6 6" : "M16 8Q20 12 16 16M19 5Q26 12 19 19"),
  );
const audio = new KTVAudio();
let incident = "",
  highlight = 0,
  muted = false,
  hero = 0,
  inGame = false,
  paused = false,
  serial = 0,
  round: Round,
  scene: Club;
let save = {
  scoreVersion: 2,
  legacy: [] as { hero: number; points: number; time: number }[],
  musicVolume: 0.65,
  effectsVolume: 0.8,
  scores: [] as { hero: number; points: number; time: number }[],
  won: [] as number[],
  badges: [] as number[],
  loss: 0,
  muted: false,
};
try {
  const prior = JSON.parse(localStorage.ktv_v2 || "{}");
  if (prior && typeof prior === "object") {
    Object.assign(save, prior);
    if (prior.scoreVersion !== 2) {
      save.legacy = save.scores;
      save.scores = [];
      save.scoreVersion = 2;
    }
    for (const k of ["won", "badges", "scores", "legacy"] as const)
      if (!Array.isArray(save[k])) save[k] = [];
    for (const k of ["scores", "legacy"] as const)
      save[k] = save[k].filter(
        (r) => r && [r.hero, r.points, r.time].every(Number.isFinite),
      );
  }
  for (const k of ["musicVolume", "effectsVolume"] as const)
    save[k] = Number.isFinite(save[k])
      ? Math.max(0, Math.min(1, save[k]))
      : 0.65;
  muted = save.muted === true;
} catch {}
function persist() {
  try {
    save.muted = muted;
    localStorage.ktv_v2 = JSON.stringify(save);
  } catch {}
}
audio.setVolumes(save.musicVolume, save.effectsVolume);
audio.setMuted(muted);
const audioOn = () => void audio.unlock();
document.addEventListener("pointerdown", audioOn, { once: true });
document.addEventListener("keydown", audioOn, { once: true });
function mixer() {
  return (
    '<div class="mix">' +
    (["musicVolume", "effectsVolume"] as const)
      .map(
        (key, i) =>
          `<label>${i ? "Hiệu ứng" : "Nhạc nền"} <input type="range" data-level="${key}" value="${save[key] * 100}" min="0" max="100"></label>`,
      )
      .join("") +
    "</div>"
  );
}
document.addEventListener("input", (e) => {
  const el = e.target as HTMLInputElement;
  const key = el.dataset.level;
  if (key === "musicVolume" || key === "effectsVolume") {
    save[key] = el.valueAsNumber / 100;
    audio.setVolumes(save.musicVolume, save.effectsVolume);
    persist();
  }
});
function mute() {
  audioOn();
  muted = !muted;
  persist();
  $("#sound").innerHTML = volume();
  audio.setMuted(muted);
  audio.cue("select");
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
    (save.scores
      .map(
        (r, i) =>
          `<p>#${i + 1}　${names[r.hero]} · ${r.time}s <b>${r.points} đ</b></p>`,
      )
      .join("") || "<p>Chưa ai thoát được!</p>") +
      (save.legacy.length
        ? "<details><summary>Kỷ lục phiên bản 1</summary>" +
          save.legacy
            .map((r) => `<p>${names[r.hero]} · ${r.time}s · ${r.points} đ</p>`)
            .join("") +
          "</details>"
        : ""),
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
  paused = false;
  audio.setPaused(document.hidden);
  audio.setScene("lobby", 0);
  inGame = false;
  serial++;
  scene?.scene.pause();
  menu.innerHTML = `<section id="lobby">
 <div class="back" style="background-image:url('${room()}')"></div>
 <nav>${btn("record", icon("M6 3H18V9Q18 15 12 15Q6 15 6 9ZM6 5H2Q2 12 7 11M18 5H22Q22 12 17 11M12 15V20M7 21H17") + "<span>Bảng vàng</span>")}<aside>${btn("help", "?")}${btn("sound", volume())}</aside></nav>
 <header><i>★ KTV • ĐÊM NAY AI BAO? ★</i><h1>Đại Đào Thoát</h1><strong>HÓA ĐƠN 18.680.000Đ　 /　 VÍ 47.000Đ</strong></header>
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
      joke("pick" + i) +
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
      audio.cue("select");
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
      `<p>Chạy lên cửa EXIT màu xanh trong 90 giây. Theo mũi tên xanh. Lần đầu bị tóm chỉ mất dép, lần sau ở lại rửa ly!</p><p>Di chuyển bằng WASD, phím mũi tên hoặc cần ảo. Space tung chiêu một lần. E tương tác với chị em. Esc tạm dừng.</p><p>🎤 +200　🍉 +100　⚡ Tăng tốc<br>⏰ +5 giây　🍌 Trượt chân</p><p>Nhặt mic hoặc trái cây cách nhau tối đa 8 giây để nhân điểm ×1,5 rồi ×2. Nắp chai +50.</p><p>Thắng +1.000 và 20 điểm mỗi giây còn lại. Kỷ lục lưu trên thiết bị này.</p>${mixer()}`,
    ),
  );
}
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
async function intro() {
  audioOn();
  const key = ++serial;
  $("#lobby").inert = true;
  menu.insertAdjacentHTML(
    "beforeend",
    `<section class="cover intro"><article><h2>KTV • VIP 03</h2>Phòng VIP <b>2.500.000</b><br>Bia & nước <b>5.400.000</b><br>6 dĩa trái cây <b>3.600.000</b><br>Phục vụ <b>6.000.000</b><br>Khăn lạnh <b>180.000</b><br>Phí tổn thương thính giác <b>1.000.000</b><hr>THÀNH TIỀN <b>18.680.000đ</b><br>Số dư cả nhóm <b>47.000đ</b></article><div id="talk"></div>${btn("skip", "Bỏ qua ▶")}</section>`,
  );
  click("skip", () => start());
  await wait(450);
  if (key !== serial) return;
  audio.setScene("bill");
  audio.cue("bill");
  await wait(1500);
  for (const [id, line] of [
    "Ủa, ai nói bao?",
    "Tao nói bao vui.",
    "Tao đặt xe rồi.",
    "Các anh đi đâu đấy?",
  ].entries()) {
    if (key !== serial) return;
    const speaker = id === 3 ? 9 : id;
    $("#talk").innerHTML =
      img(speaker, "panic") +
      "<span>" +
      names[speaker] +
      "<br><strong>" +
      line +
      "</strong></span>";
    if (id === 3) audio.cue("near");
    await wait(1100);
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
  audio.setPaused(value);
  reset();
  $("#pauseLayer").hidden = !value;
  if (!value) audioOn();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause(true);
  audio.setPaused(document.hidden || paused);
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
function start(map = Math.floor(Math.random() * 3), seed?: number) {
  serial++;
  reset();
  paused = false;
  round = new Round(hero, map, seed);
  audio.setPaused(false);
  audio.update({ danger: 0, remaining: 90, remix: false });
  audio.setScene("run", map);
  incident = "";
  highlight = 0;
  let lockedLine = "",
    lockedUntil = 0,
    lockedPriority = 0;
  round.cue = (key) => {
    const priority =
      key === "rescue"
        ? 5
        : key.startsWith("enemy")
          ? 3
          : key.startsWith("npc")
            ? 4
            : key.startsWith("event")
              ? 3
              : key === "skill"
                ? 2
                : 1;
    const line = joke(key === "skill" ? key + hero : key);
    if (round.t < lockedUntil && priority < lockedPriority) {
      round.notice = lockedLine;
      round.expire = lockedUntil;
    } else {
      if (line) round.notice = line;
      lockedLine = round.notice;
      lockedUntil = round.t + 1.6;
      lockedPriority = priority;
    }
    if (priority >= highlight) {
      incident = key === "rescue" ? "Dép ở lại. Người phải đi!" : round.notice;
      highlight = priority;
    }
    const fx: Record<string, string> = {
      npc3: "slipper",
      npc5: "feedback",
      npc6: "trolley",
      npc8: "cash",
      event3: "phone",
      event7: "phone",
      event8: "feedback",
      enemy9: "near",
    };
    if (fx[key]) audio.cue(fx[key]);
  };
  round.sound = (s) => {
    audio.cue(s === "combo" ? "cash" : s === "rescue" ? "slipper" : s);
    if (s === "skill")
      $("#boom").innerHTML =
        "<div>" + img(hero, "skill") + skills[hero] + "</div>";
  };
  menu.innerHTML = `<div id="hud"><canvas id="mini" width="75" height="255"></canvas><div id="top"><div id="stats"></div>${btn("sound", volume())}${btn("pause", "Ⅱ")}</div>
 <div id="chain"></div><div id="toast"></div><div id="boom"></div><div id="call">Mẹ gọi video… ${btn("reject", "Từ chối")}</div>
 <div id="stick"><i></i></div>${btn("power", "")}${btn("use", "")}
 <div id="pauseLayer" class="cover" hidden><h2>Tạm dừng</h2>${mixer()}${btn("resume", "Chạy tiếp", "go")}${btn("back", "Về phòng VIP")}</div></div>`;
  click("sound", mute);
  click("pause", () => pause(true));
  click("resume", () => pause(false));
  click("back", lobby);
  $("#pause").ariaLabel = "Tạm dừng";
  $("#sound").ariaLabel = "Âm thanh";
  click("reject", () => {
    round.spot = round.t + 4;
    round.event = -1;
    audio.cue("event");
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
    if (id !== -1 || paused) return;
    id = e.pointerId;
    pad.setPointerCapture(id);
    move(e);
  };
  function move(e: PointerEvent) {
    if (id !== e.pointerId || paused) return;
    const b = pad.getBoundingClientRect(),
      x = e.clientX - b.x - b.width / 2,
      y = e.clientY - b.y - b.height / 2,
      k = Math.max(Math.hypot(x, y), b.width * 0.25);
    if (Math.hypot(x, y) < b.width * 0.05) {
      joy = [0, 0];
      $("#stick i").style.transform = "";
      return;
    }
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
  audio.setScene(win ? "win" : "lose");
  const best = save.scores[0]?.points;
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
  const ending = win
    ? r.apron > r.t
      ? 2
      : r.missingShoe
        ? 1
        : 0
    : r.reason === "Hết giờ"
      ? 4
      : 3;
  const title = [
    "Thoát nạn",
    "Chân trần đại hiệp",
    "Nhân viên xuất sắc",
    "Ở lại rửa ly",
    "Gia hạn phòng",
  ][ending];
  const art = [
    '<span class="taxi">🛵</span>',
    '<span class="shoe">🩴</span>',
    '<span class="shift">LỊCH TRỰC<br>Thứ Hai → Chủ Nhật</span>',
    img(9) + '<span class="cups">🥛<br>🥛🥛<br>🥛🥛🥛</span>',
    '<span class="shift bill">+ 1 GIỜ<br>2.500.000đ</span>',
  ][ending];
  const bonus = win ? 1000 + Math.floor(r.clock) * 20 : 0;
  const tip =
    !win && !r.used
      ? "Chiêu còn nguyên. Người thì hết đường."
      : ending === 4
        ? "Lối STAFF giúp rút ngắn đường chạy."
        : r.fruit < 4
          ? "Gom mic và trái cây trong 8 giây để nhân điểm."
          : "Thử thoát mà không dùng chiêu nhé!";
  const delta =
    best === undefined
      ? win
        ? "Kỷ lục đầu tiên!"
        : "Chưa có kỷ lục"
      : r.points === best
        ? "Bằng kỷ lục"
        : (r.points > best ? "+" : "") + (r.points - best) + " so với kỷ lục";
  menu.innerHTML = `<section class="cover result"><div class="resultArt"><h2>${title}</h2><div class="finale scene${ending}">${img(hero, win ? "win" : "panic", r.missingShoe)}${art}</div><strong>${joke("end" + ending)}</strong></div>
  <div class="resultInfo"><article><b>${Math.ceil(r.clock)}s còn lại</b>${mapNames[r.map]} · ${Math.round(r.t)}s<br>${win ? "Đã thoát" : r.reason}<b>${r.points} điểm</b><br>Nhặt đồ ${r.points - bonus} + Thoát ${bonus}<hr>${delta}<small>${incident || "Cả nhóm còn đúng 47.000đ!"}</small></article>
  ${unlock.length ? "★ " + unlock.join(" • ") : ""}<p>${tip}</p>
  ${btn("again", "Chạy lại ↻", "go")}${btn("home", "Đổi đại gia")}</div></section>`;
  click("again", () => start(r.map));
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
  set(
    "#chain",
    r.combo
      ? ["", "Khách thường ×1", "Khách VIP ×1,5", "Khách không trả tiền ×2"][
          r.combo
        ] +
          " · " +
          Math.ceil(r.comboUntil - t) +
          "s"
      : "",
  );
  $("#stats").style.color = r.clock < 10 ? "#ff737b" : "white";
  $("#toast").classList.toggle("low", r.p.y < 6);
  set(
    "#toast",
    r.rescueUntil > t
      ? "Dép ở lại. Người phải đi!"
      : [18, 42].some((v) => t >= v - 2 && t < v)
        ? "Sắp tới • " + events[r.queue[r.fired]]
        : t < r.expire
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
    (r.apron > t
      ? "Cởi tạp dề"
      : n
        ? names[n.id].split(" ")[0] +
          " · " +
          [
            "Tăng tốc",
            r.frame(n, r.enemies[0]) ? "Giữ quản lý" : "Dụ quản lý lại gần",
            "Hát đẩy lùi",
            "Đi xe đẩy",
            "Cải trang",
            "Chặn đường",
          ][n.id - 3]
        : "") + " · E",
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
  accents: Phaser.GameObjects.Image[] = [];
  guests: Phaser.GameObjects.Image[] = [];
  dropped!: Phaser.GameObjects.Text;
  caps: Phaser.GameObjects.Text[] = [];
  floorMap = -1;
  create() {
    scene = this;
    faces.forEach((im, key) => this.textures.addImage(key, im));
    lobby();
  }
  mount() {
    this.children.removeAll(true);
    this.cast.clear();
    this.accents = [];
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
      if (this.floorMap === r.map && this.textures.exists(key)) {
        this.add.image(-28, (k * 6 - 0.5) * S, key).setOrigin(0);
        continue;
      }
      if (this.textures.exists(key)) this.textures.remove(key);
      const tex = this.textures.createCanvas(key, W * S, 7 * S)!,
        g = tex.context;

      for (let y = 0; y < (k === 13 ? 7 : 6); y++)
        for (let x = 0; x < W; x++) {
          const row = y + k * 6,
            block = r.walls.has(row * W + x);
          g.save();
          g.translate(x * S, y * S);
          drawClubTile(g, {
            x,
            row,
            map: r.map,
            zone: k < 4 ? 0 : k < 9 ? 1 : 2,
            blocked: block,
            prop: props.get(row * W + x),
            size: S,
          });
          g.restore();
        }
      // Bake overlapping pools of coloured stage light into each room once.
      g.save();
      g.globalCompositeOperation = "screen";
      for (const col of [4, 12, 20]) {
        const x = (col + 0.5) * S,
          y = (col === 12 ? 2 : 4) * S;
        const wash = g.createRadialGradient(x, y, 5, x, y, 240);
        const color = [
          ["#3c5fff", "#dd31ff"],
          ["#ff9846", "#eb295b"],
          ["#ffc840", "#f33585"],
        ][r.map][col === 12 ? 1 : 0];
        wash.addColorStop(0, color + "48");
        wash.addColorStop(1, color + "00");
        g.fillStyle = wash;
        g.fillRect(x - 240, y - 240, 480, 480);
      }
      g.restore();
      tex.refresh();
      this.add.image(-28, (k * 6 - 0.5) * S, key).setOrigin(0);
    }
    for (let k = 0; k < 14; k++) {
      const y = k * 6 + 3;
      this.floorMap = r.map;
      const accent = (
        name: string,
        x: number,
        row: number,
        w: number,
        h: number,
      ) => {
        const im = this.add.image(x * S, row * S, name).setDisplaySize(w, h);
        this.accents.push(im);
        return im;
      };
      const left = (r.map + k) % 2 === 0,
        x = left ? 7 : 17;
      const blocked = (x: number, y: number) => r.walls.has(y * W + x);
      if ([x - 1, x, x + 1].every((v) => blocked(v, y + 2)))
        accent(k === 0 ? "desk" : "sofa", x, y + 2, 163, 80);
      accent(["staff", "search", "guest"][k % 3], 1, y, 55, 67);
      accent(k % 3 === 1 ? "plant" : "guest", 23, y, 52, 65);
      const screenX = Array.from({ length: 20 }, (_, i) => i + 2).find(
        (a) =>
          [a - 1, a, a + 1].every((b) => blocked(b, y - 3)) &&
          Math.abs(a - x) > 5,
      );
      if (screenX)
        accent(k % 4 === 0 ? "toilet" : "screen", screenX, y - 3, 142, 65);
      const wallX = Array.from({ length: 17 }, (_, i) => i + 4).find(
        (a) =>
          [a - 1, a, a + 1].every((b) => r.walls.has((y - 3) * W + b)) &&
          Math.abs(a - x) < 3,
      );
      if (wallX && k > 0)
        accent(
          ["disco", "birthday", "chandelier"][r.map],
          wallX,
          y - 3,
          r.map === 2 ? 121 : 78,
          r.map === 2 ? 91 : 73,
        );
      const door = Array.from({ length: 23 }, (_, i) => i + 1).filter(
        (x) => !r.walls.has((y - 3) * W + x),
      );
      const labelText =
        k === 0 ? "LỄ TÂN" : k < 4 ? "SẢNH" : k < 9 ? "KARAOKE" : "VIP";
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
    this.dropped = label(0, 0, "🩴", 34).setVisible(false);
    this.caps = [0, 1, 2].map(() =>
      label(0, 0, "✪", 36, "#ffcc51").setVisible(false),
    );
    this.guests = [0, 1, 2].map(() =>
      this.add.image(0, 0, "guest").setDisplaySize(48, 62).setVisible(false),
    );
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
    const danger = Math.min(
      ...r.enemies
        .filter((e) => e.active && e.until <= t)
        .map((e) => dist(e, p)),
    );
    audio.update({
      remaining: r.clock,
      remix: r.event === 4,
      danger: 1 - danger / 11,
      percussion: r.event === 8,
    });
    this.dropped.setVisible(!!r.droppedShoe);
    if (r.droppedShoe)
      this.dropped.setPosition(r.droppedShoe.x * S, r.droppedShoe.y * S);
    this.caps.forEach((el, i) => {
      const cap = r.caps[i];
      el.setVisible(!!cap && !cap.used);
      if (cap) el.setPosition(cap.x * S, cap.y * S);
    });
    if (!reduced)
      for (const im of this.accents) {
        if (Math.abs(im.y - p.y * S) > 900) continue;
        const kind = im.texture.key;
        if (kind === "screen") im.setAlpha(0.84 + 0.16 * Math.sin(5 * t));
        else if (kind === "guest" || kind === "search" || kind === "staff")
          im.setAngle((r.event === 11 ? 19 : 5) * Math.sin(t * 6 + im.x));
        else if (kind === "disco" || kind === "chandelier")
          im.setAngle(5 * Math.sin(2 * t)).setAlpha(
            0.88 + 0.12 * Math.cos(t * 4),
          );
      }
    if (r.guide) {
      const aim = r.see(p, r.guide)
        ? r.guide
        : xy(
            r.route
              .slice(0, 5)
              .reverse()
              .find((i) => r.see(p, xy(i))) ??
              r.route[0] ??
              37,
          );
      const a = Math.atan2(aim.y - p.y, aim.x - p.x);
      const point = (d: number, w: number) =>
        new Phaser.Math.Vector2(
          p.x * S + d * Math.cos(a) - w * Math.sin(a),
          p.y * S - 15 + d * Math.sin(a) + w * Math.cos(a),
        );
      const d = 76 + (reduced ? 0 : 4 * Math.sin(t * 6));
      fx.lineStyle(14, 0x0d1b2a, 0.95).strokePoints([
        point(d, -13),
        point(d + 12, 0),
        point(d, 13),
      ]);
      fx.lineStyle(7, 0x5affbe).strokePoints([
        point(d, -13),
        point(d + 12, 0),
        point(d, 13),
      ]);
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
        a.moving && !reduced
          ? Math.floor(t * (a === p ? [12, 9, 10][hero] : 10)) % 2
            ? 1
            : -1
          : 0;
      im.setTexture(
        a.id + "-" + frame + (a === p && r.missingShoe ? "bare" : ""),
      )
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
      if (a === p && !r.guide)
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
      if (
        a !== p &&
        !reduced &&
        (r.event === 11 ||
          (a.id === 9 && (r.event === 6 || (r.live && a.until > t))) ||
          (a.used && r.live && a.id === 4))
      )
        im.setAngle(Math.sin(t * 12) * 17);
      if (a === p && r.rescueUntil > t)
        fx.lineStyle(3, 0x69ffff, 0.85).strokeCircle(X, Y - 22, 40);
      if (a === p && hero === 2 && p.moving && !reduced) {
        const f = (t * 2) % 1;
        g.fillStyle(0x82e3a4, 1 - f).fillRect(
          X - p.dir * (30 + 35 * f),
          Y - 45 - 22 * Math.sin(f * Math.PI),
          13,
          7,
        );
      }
      if (a === p && p.moving && !reduced) {
        for (let j = 0; j < 3; j++)
          g.fillStyle(r.dash > t ? 0xffde4f : 0xffe1fa, 0.34).fillCircle(
            X - p.dir * (12 + ((t * 110 + j * 8) % 24)),
            Y + 7 - j * 4,
            4 - j,
          );
      }
      if (a.used && a.id >= 3 && a.id < 9 && dist(a, p) < 2.5)
        im.setAngle(reduced ? 0 : 10 * Math.sin(t * 8)).setAlpha(0.82);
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
    if (r.shoe > t && !r.missingShoe)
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
      const b = xy(r.bar),
        len = reduced ? 164 : Math.min(164, (t + 3 - r.paper) * 450);
      g.fillStyle(0xfff2ca).fillRect(b.x * S - 82, b.y * S, len, 13);
      for (let x = 3; x < len - 4; x += 5)
        g.fillStyle(0x58314b).fillRect(
          b.x * S - 82 + x,
          b.y * S + 2,
          2,
          5 + (x % 5),
        );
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
    this.guests.forEach((im, i) => {
      const duet = r.event === 6;
      im.setVisible(r.party || (duet && i === 0) || (r.event === 9 && i < 2));
      if (!im.visible) return;
      const at = duet ? r.enemies[0] : r.guest;
      im.setPosition(
        (at.x + (duet ? 0.8 : i - (r.party ? 1 : 0.5))) * S,
        at.y * S - 18,
      )
        .setFlipX(i === 1)
        .setAngle(reduced ? 0 : 13 * Math.sin(t * 10 + i));
    });
    if (r.event === 7)
      fx.fillStyle(0x23143d)
        .fillRoundedRect(p.x * S + 13, p.y * S - 44, 13, 23, 3)
        .fillStyle(0x7afae4)
        .fillRect(p.x * S + 15, p.y * S - 42, 9, 16);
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
  async function preload(key: string, url: string) {
    const im = new Image();
    im.src = url;
    await im.decode();
    faces.set(key, im);
  }
  const jobs: Promise<void>[] = [];
  for (const key of [
    "screen",
    "disco",
    "guest",
    "plant",
    "staff",
    "search",
    "desk",
    "chandelier",
    "birthday",
    "toilet",
    "sofa",
  ] as const)
    jobs.push(preload(key, venueAccent(key)));
  for (let id = 0; id < 12; id++)
    for (const frame of [-1, 0, 1]) {
      const key = id + "-" + frame;
      jobs.push(preload(key, person(id, frame, id < 3 ? "run" : "normal")));
      if (id < 3)
        jobs.push(preload(key + "bare", person(id, frame, "run", true)));
    }
  await Promise.all(jobs);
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
        get audio() {
          return audio.status;
        },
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
