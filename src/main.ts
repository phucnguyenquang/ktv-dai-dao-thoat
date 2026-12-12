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
  pickupArt,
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
  clubBills,
  dailyChallenge,
  type Actor,
  type SimFX,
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
  chosenMap = -1,
  isDailyRun = false,
  inGame = false,
  paused = false,
  serial = 0,
  round: Round,
  scene: Club;
const formatBill = (n: number) =>
  n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "Đ";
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
  const daily = dailyChallenge();
  const billFor = (choice: number) =>
    clubBills[choice === 3 ? daily.map : choice >= 0 ? choice : 0];
  menu.innerHTML = `<section id="lobby">
 <div class="back" style="background-image:url('${room()}')"></div>
 <nav>${btn("record", icon("M6 3H18V9Q18 15 12 15Q6 15 6 9ZM6 5H2Q2 12 7 11M18 5H22Q22 12 17 11M12 15V20M7 21H17") + "<span>Bảng vàng</span>")}<aside>${btn("help", "?")}${btn("sound", volume())}</aside></nav>
 <header><i>★ KTV • ĐÊM NAY AI BAO? ★</i><h1>Đại Đào Thoát</h1><strong id="billBanner">HÓA ĐƠN ${formatBill(billFor(chosenMap))}　 /　 VÍ 47.000Đ</strong></header>
 <div class="select"><em>CHỌN ĐẠI GIA</em></div>
 <div class="trio">${skills.map((s, i) => `<button id="pick${i}" class="pick"><div class="crew">${img(3 + 2 * i)}${img(4 + 2 * i)}${img(i)}</div><div class="tag"><b>${names[i]}</b><span>${s}</span></div></button>`).join("")}</div>
 <footer><div class="venues" role="group" aria-label="Chọn quán">${[
   [-1, "Ngẫu nhiên"],
   [0, "Kim Cương"],
   [1, "Thiên Đường"],
   [2, "Hoàng Gia"],
   [3, "★ Bill Hôm Nay"],
 ]
   .map(
     ([v, label]) =>
       `<button class="venue${v === 3 ? " daily" : ""}" data-venue="${v}" aria-pressed="${chosenMap === v}">${label}</button>`,
   )
   .join("")}</div><div id="desc"></div>${btn("start", "Chạy ngay ▶", "go")}</footer></section>`;
  function selectVenue(v: number) {
    chosenMap = v;
    menu.querySelectorAll<HTMLButtonElement>(".venue").forEach((b) => {
      b.setAttribute("aria-pressed", String(Number(b.dataset.venue) === v));
    });
    $("#billBanner").textContent =
      (v === 3 ? "BILL HÔM NAY · " : "HÓA ĐƠN ") +
      formatBill(billFor(v)) +
      "　 /　 VÍ 47.000Đ";
  }
  menu.querySelectorAll<HTMLButtonElement>(".venue").forEach((b) => {
    b.onclick = () => {
      selectVenue(Number(b.dataset.venue));
      audio.cue("select");
    };
  });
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
      `<p>Chạy lên cửa EXIT màu xanh trong 90 giây. Theo mũi tên xanh. Lần đầu bị tóm chỉ mất dép, lần sau ở lại rửa ly!</p><p>Di chuyển bằng WASD, phím mũi tên hoặc cần ảo. Space tung chiêu (đạt chuỗi ×2 sẽ sạc thêm 1 lần!). E tương tác với chị em. Esc tạm dừng.</p><p>🎤 +200　🍉 +100　⚡ Tăng tốc<br>⏰ +5 giây　🍌 Trượt chân</p><p>Cẩn thận đèn pin bảo vệ và dải hóa đơn của kế toán trưởng. Nhặt mic hoặc trái cây cách nhau tối đa 8 giây để nhân điểm ×1,5 rồi ×2. Nắp chai +50.</p><p>Thắng +1.000 và 20 điểm mỗi giây còn lại. Kỷ lục lưu trên thiết bị này.</p>${mixer()}`,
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
function start(map?: number, seed?: number, dailyFlag = false) {
  serial++;
  reset();
  paused = false;
  if (map === undefined) {
    if (chosenMap === 3) {
      const d = dailyChallenge();
      map = d.map;
      seed = d.seed;
      isDailyRun = true;
    } else if (chosenMap >= 0 && chosenMap <= 2) {
      map = chosenMap;
      isDailyRun = false;
    } else {
      map = Math.floor(Math.random() * 3);
      isDailyRun = false;
    }
  } else {
    isDailyRun = dailyFlag;
  }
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
  menu.innerHTML = `<div id="hud"><div id="vignette"></div><canvas id="mini" width="75" height="255"></canvas><div id="top"><div id="stats"></div>${btn("sound", volume())}${btn("pause", "Ⅱ")}</div>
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
async function exportReceipt(
  r: Round,
  title: string,
  win: boolean,
  bonus: number,
  unlock: string[],
) {
  const c = document.createElement("canvas");
  c.width = 720;
  c.height = 1040;
  const g = c.getContext("2d")!;
  // Background club glow
  const bg = g.createLinearGradient(0, 0, 0, c.height);
  bg.addColorStop(0, "#1d0c3a");
  bg.addColorStop(1, "#0d061f");
  g.fillStyle = bg;
  g.fillRect(0, 0, c.width, c.height);
  // Thermal receipt sheet with jagged top/bottom teeth
  const rx = 56,
    ry = 48,
    rw = 608,
    rh = 944;
  g.fillStyle = "#fff5d6";
  g.beginPath();
  g.moveTo(rx, ry);
  for (let x = rx; x < rx + rw; x += 24) {
    g.lineTo(x + 12, ry + 10);
    g.lineTo(x + 24, ry);
  }
  g.lineTo(rx + rw, ry + rh);
  for (let x = rx + rw; x > rx; x -= 24) {
    g.lineTo(x - 12, ry + rh - 10);
    g.lineTo(x - 24, ry + rh);
  }
  g.closePath();
  g.fill();
  g.fillStyle = "#2b133d";
  g.textAlign = "center";
  g.font = "800 32px 'Be Vietnam Pro', sans-serif";
  g.fillText("★ KTV ĐẠI ĐÀO THOÁT ★", 360, 118);
  g.font = "800 20px 'Be Vietnam Pro', sans-serif";
  g.fillStyle = "#8a2758";
  const daily = dailyChallenge();
  g.fillText(
    `QUÁN ${mapNames[r.map].toUpperCase()} · ${isDailyRun ? "BILL HÔM NAY " + daily.key : "PHÒNG VIP 03"}`,
    360,
    152,
  );
  // Draw hero portrait
  const portrait = new Image();
  portrait.src = person(hero, 0, win ? "win" : "panic", r.missingShoe);
  await portrait.decode().catch(() => {});
  g.drawImage(portrait, 285, 174, 150, 210);
  // Stamp
  g.save();
  g.translate(360, 428);
  g.rotate(-0.07);
  g.strokeStyle = win ? "#0c8f5a" : "#c6244b";
  g.lineWidth = 5;
  g.strokeRect(-210, -34, 420, 62);
  g.fillStyle = win ? "#0c8f5a" : "#c6244b";
  g.font = "800 32px 'Be Vietnam Pro', sans-serif";
  g.fillText(title.toUpperCase(), 0, 8);
  g.restore();
  // Divider
  g.strokeStyle = "#caa97a";
  g.setLineDash([8, 8]);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(96, 488);
  g.lineTo(624, 488);
  g.stroke();
  g.setLineDash([]);
  // Line items
  const billAmt = clubBills[r.map];
  const rows: [string, string][] = [
    ["Đại gia", names[hero]],
    ["Hóa đơn gốc", formatBill(billAmt)],
    ["Số dư ví", "47.000Đ"],
    ["Trạng thái", win ? `THOÁT TRONG ${Math.round(r.t)}s` : r.reason],
    ["Dép tổ ong", r.missingShoe ? "Mất 1 chiếc (chân trần)" : "Còn nguyên đôi"],
    ["Điểm nhặt đồ", `${r.points - bonus} đ`],
    ["Thưởng thoát", `+${bonus} đ`],
  ];
  g.font = "800 22px 'Be Vietnam Pro', sans-serif";
  rows.forEach(([k, v], idx) => {
    const y = 538 + idx * 42;
    g.textAlign = "left";
    g.fillStyle = "#5b3a66";
    g.fillText(k, 96, y);
    g.textAlign = "right";
    g.fillStyle = "#1b0b2d";
    g.fillText(v, 624, y);
  });
  g.strokeStyle = "#caa97a";
  g.setLineDash([8, 8]);
  g.beginPath();
  g.moveTo(96, 836);
  g.lineTo(624, 836);
  g.stroke();
  g.setLineDash([]);
  g.textAlign = "left";
  g.fillStyle = "#8a2758";
  g.font = "800 28px 'Be Vietnam Pro', sans-serif";
  g.fillText("TỔNG ĐIỂM", 96, 882);
  g.textAlign = "right";
  g.fillText(`${r.points} Đ`, 624, 882);
  g.textAlign = "center";
  g.fillStyle = "#5b3a66";
  g.font = "800 18px 'Be Vietnam Pro', sans-serif";
  g.fillText(
    `“${incident || "Cả nhóm còn đúng 47.000đ!"}”`,
    360,
    928,
    540,
  );
  if (unlock.length) {
    g.fillStyle = "#b06500";
    g.fillText("★ " + unlock.join(" • "), 360, 960, 540);
  }
  const blob = await new Promise<Blob | null>((res) =>
    c.toBlob(res, "image/png"),
  );
  if (!blob) return;
  const filename = `ktv-hoa-don-${r.seed}.png`;
  const file = new File([blob], filename, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title: "KTV Đại Đào Thoát",
        text: `${names[hero]} — ${title} (${r.points} điểm)!`,
        files: [file],
      });
      return;
    } catch {}
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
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
  <div class="resultInfo"><article><b>${Math.ceil(r.clock)}s còn lại</b>${mapNames[r.map]}${isDailyRun ? " · ★ Bill Hôm Nay" : ""} · ${Math.round(r.t)}s<br>${win ? "Đã thoát" : r.reason}<b>${r.points} điểm</b><br>Nhặt đồ ${r.points - bonus} + Thoát ${bonus}<hr>${delta}<small>${incident || "Cả nhóm còn đúng 47.000đ!"}</small></article>
  ${unlock.length ? "★ " + unlock.join(" • ") : ""}<p>${tip}</p>
  <div class="resultBtns">${btn("again", "Chạy lại ↻", "go")}${btn("share", "Lưu hóa đơn 📸")}</div>${btn("home", "Đổi đại gia")}</div></section>`;
  click("again", () =>
    isDailyRun ? start(r.map, r.seed, true) : start(r.map),
  );
  click("share", async () => {
    const b = $("#share");
    b.textContent = "Đang in hóa đơn…";
    await exportReceipt(r, title, win, bonus, unlock);
    b.textContent = "Đã lưu hóa đơn ✓";
  });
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
    !r.skillReady
      ? "Đã dùng"
      : ["⚡ Tăng tốc", "♫ Hét", "₫ Tung tiền"][hero] + " · Space",
  );
  $("#power").style.opacity = !r.skillReady ? ".4" : "1";
  $("#power").classList.toggle("recharged", r.skillRecharged && r.skillReady);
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
const pickupKeys = ["mic", "fruit", "energy", "clock", "banana"] as const;
type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: number;
  size: number;
};
type Wave = {
  x: number;
  y: number;
  maxR: number;
  life: number;
  max: number;
  color: number;
};
type Ghost = {
  im: Phaser.GameObjects.Image;
  life: number;
  max: number;
};
type Popup = {
  el: Phaser.GameObjects.Text;
  life: number;
  max: number;
};
type Bubble = {
  box: Phaser.GameObjects.Container;
  life: number;
  max: number;
};
class Club extends Phaser.Scene {
  cast = new Map<Actor, Phaser.GameObjects.Image>();
  itemSprites = new Map<number, Phaser.GameObjects.Image>();
  fx!: Phaser.GameObjects.Graphics;
  decor!: Phaser.GameObjects.Graphics;
  topFx!: Phaser.GameObjects.Graphics;
  darkOverlay!: Phaser.GameObjects.Image;
  last = -1;
  hitstop = 0;
  lookX = 0;
  lookY = 0;
  ghostTimer = 0;
  accents: Phaser.GameObjects.Image[] = [];
  guests: Phaser.GameObjects.Image[] = [];
  dropped!: Phaser.GameObjects.Image;
  caps: Phaser.GameObjects.Image[] = [];
  particles: Particle[] = [];
  waves: Wave[] = [];
  ghosts: Ghost[] = [];
  popups: Popup[] = [];
  bubbles = new Map<number, Bubble>();
  floorMap = -1;
  create() {
    scene = this;
    faces.forEach((im, key) => this.textures.addImage(key, im));
    // Pre-bake a soft radial phone-flashlight darkness mask once.
    const mask = this.textures.createCanvas("darkMask", 1024, 1024)!;
    const mg = mask.context;
    const grad = mg.createRadialGradient(512, 512, 34, 512, 512, 130);
    grad.addColorStop(0, "rgba(7, 6, 30, 0)");
    grad.addColorStop(0.55, "rgba(7, 6, 30, 0.35)");
    grad.addColorStop(1, "rgba(7, 6, 30, 0.94)");
    mg.fillStyle = grad;
    mg.fillRect(0, 0, 1024, 1024);
    mask.refresh();
    lobby();
  }
  spawnBurst(x: number, y: number, color: number, count = 10) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = 70 + Math.random() * 140;
      const max = 0.32 + Math.random() * 0.25;
      this.particles.push({
        x: x * S,
        y: y * S - 10,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        life: max,
        max,
        color,
        size: 3 + Math.random() * 4,
      });
    }
  }
  spawnPopup(x: number, y: number, text: string, color: string) {
    const el = this.add
      .text(x * S, y * S - 24, text, {
        fontSize: "20px",
        fontFamily: "'Be Vietnam Pro', Arial, sans-serif",
        fontStyle: "bold",
        color,
        stroke: "#1b0b2d",
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(9200);
    this.popups.push({ el, life: 0.95, max: 0.95 });
  }
  spawnBubble(actorId: number, text: string, color = "#fff4de") {
    const prev = this.bubbles.get(actorId);
    if (prev) prev.box.destroy();
    const txt = this.add
      .text(0, 0, text, {
        fontSize: "13px",
        fontFamily: "'Be Vietnam Pro', Arial, sans-serif",
        fontStyle: "bold",
        color: "#1b0b2d",
        align: "center",
      })
      .setOrigin(0.5);
    const padX = 12,
      padY = 6,
      bw = Math.min(220, txt.width + padX * 2),
      bh = txt.height + padY * 2;
    const bg = this.add.graphics();
    bg.fillStyle(Phaser.Display.Color.HexStringToColor(color).color, 0.96);
    bg.lineStyle(3, 0x1b0b2d, 1);
    bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 11);
    bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 11);
    bg.fillTriangle(-6, bh / 2 - 1, 6, bh / 2 - 1, 0, bh / 2 + 8);
    bg.lineBetween(-6, bh / 2, 0, bh / 2 + 8);
    bg.lineBetween(6, bh / 2, 0, bh / 2 + 8);
    const box = this.add.container(0, 0, [bg, txt]).setDepth(9400);
    this.bubbles.set(actorId, { box, life: 1.7, max: 1.7 });
  }
  handleFX(list: SimFX[]) {
    for (const ev of list) {
      if (ev.kind === "popup") this.spawnPopup(ev.x, ev.y, ev.text, ev.color);
      else if (ev.kind === "bubble")
        this.spawnBubble(ev.actorId, ev.text, ev.color);
      else if (ev.kind === "burst")
        this.spawnBurst(ev.x, ev.y, ev.color, ev.count ?? 10);
      else if (ev.kind === "wave" && !reduced)
        this.waves.push({
          x: ev.x * S,
          y: ev.y * S - 10,
          maxR: ev.radius * S,
          life: 0.42,
          max: 0.42,
          color: ev.color,
        });
      else if (ev.kind === "shake" && !reduced)
        this.cameras.main.shake(ev.ms, ev.power);
      else if (ev.kind === "hitstop" && !reduced)
        this.hitstop = Math.max(this.hitstop, ev.ms / 1000);
    }
  }
  mount() {
    this.children.removeAll(true);
    this.cast.clear();
    this.itemSprites.clear();
    this.accents = [];
    this.particles = [];
    this.waves = [];
    this.ghosts = [];
    this.popups = [];
    this.bubbles.clear();
    this.hitstop = 0;
    this.lookX = 0;
    this.lookY = 0;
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
        const im = this.add
          .image(a.x * S, a.y * S, "p-" + pickupKeys[a.id - 12])
          .setDisplaySize(46, 46)
          .setDepth(80 + a.y * S);
        this.itemSprites.set(a.home, im);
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
    this.dropped = this.add
      .image(0, 0, "p-slipper")
      .setDisplaySize(42, 42)
      .setDepth(95)
      .setVisible(false);
    this.caps = [0, 1, 2].map(() =>
      this.add
        .image(0, 0, "p-cap")
        .setDisplaySize(38, 38)
        .setDepth(95)
        .setVisible(false),
    );
    this.guests = [0, 1, 2].map(() =>
      this.add.image(0, 0, "guest").setDisplaySize(48, 62).setVisible(false),
    );
    this.fx = this.add.graphics().setDepth(8800);
    this.darkOverlay = this.add
      .image(0, 0, "darkMask")
      .setScale(2.8)
      .setDepth(8950)
      .setVisible(false);
    this.topFx = this.add.graphics().setDepth(9100);
    this.cameras.main.startFollow(
      this.cast.get(r.p)!,
      true,
      reduced ? 1 : 0.14,
      reduced ? 1 : 0.14,
    );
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
    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
    } else {
      for (let i = 0; i < count; i++) r.step(dt / count, x, y);
    }
    if (r.end) {
      finish();
      return;
    }
    this.handleFX(r.drainFX());
    const t = r.t,
      p = r.p,
      g = this.decor.clear(),
      fx = this.fx.clear(),
      topFx = this.topFx.clear();
    if (!reduced) {
      const targetLX = Math.max(-1, Math.min(1, x)) * 46;
      const targetLY = Math.max(-1, Math.min(1, y)) * 46;
      this.lookX += (targetLX - this.lookX) * Math.min(1, dt * 5);
      this.lookY += (targetLY - this.lookY) * Math.min(1, dt * 5);
      this.cameras.main.setFollowOffset(-this.lookX, -this.lookY);
    }
    const danger = Math.min(
      ...r.enemies
        .filter((e) => e.active && e.until <= t)
        .map((e) => dist(e, p)),
    );
    const dangerLevel = Math.max(0, Math.min(1, 1 - danger / 10));
    audio.update({
      remaining: r.clock,
      remix: r.event === 4,
      danger: 1 - danger / 11,
      percussion: r.event === 8,
    });
    const vig = $("#vignette");
    if (vig) {
      const pulse =
        dangerLevel > 0.35
          ? (dangerLevel - 0.35) * (reduced ? 0.9 : 0.85 + 0.3 * Math.sin(t * 9))
          : 0;
      vig.style.opacity = String(Math.min(0.85, pulse));
    }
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
      const im = this.itemSprites.get(a.home)!;
      im.setActive(!a.used).setVisible(!a.used);
      if (!a.used) {
        const bob = reduced ? 0 : Math.sin(t * 4.5 + a.home) * 4;
        im.setPosition(a.x * S, a.y * S - 4 + bob);
        g.fillStyle(0x11081e, 0.45).fillEllipse(a.x * S, a.y * S + 14, 30, 11);
      }
    }
    // Guard flashlight vision cone on the floor
    const guard = r.enemies[1];
    if (guard && guard.active && guard.until <= t) {
      const gx = guard.x * S,
        gy = guard.y * S - 6,
        dir = guard.dir || 1,
        len = 5.4 * S,
        spread = 2.1 * S;
      const alert = r.guardAlertUntil > t;
      g.fillStyle(alert ? 0xff4966 : 0xffe97a, alert ? 0.28 : 0.16).fillTriangle(
        gx,
        gy,
        gx + dir * len,
        gy - spread,
        gx + dir * len,
        gy + spread,
      );
    }
    // Accountant receipt tripwire strip
    if (r.billTrap && r.billTrapUntil > t) {
      const tx = r.billTrap.x * S,
        ty = r.billTrap.y * S;
      g.fillStyle(0xfff3cc, 0.92).fillRoundedRect(tx - 58, ty - 6, 116, 14, 4);
      g.lineStyle(2, 0xc7365f, 0.85).strokeRoundedRect(
        tx - 58,
        ty - 6,
        116,
        14,
        4,
      );
      for (let rx = -48; rx <= 44; rx += 10)
        g.fillStyle(0x522546, 0.75).fillRect(tx + rx, ty - 2, 5, 6);
    }
    // Exit floor beacon pulsing when player approaches top lobby
    if (p.y < 14) {
      const pulse = 0.45 + 0.35 * Math.sin(t * 7);
      g.lineStyle(5, 0x56ffb6, pulse).strokeEllipse(12 * S, 1.4 * S, 110, 44);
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
      const panicked = a === p && (dangerLevel > 0.55 || r.rescueUntil > t);
      const texKey = panicked
        ? a.id + "-panic" + (r.missingShoe ? "bare" : "")
        : a.id + "-" + frame + (a === p && r.missingShoe ? "bare" : "");
      im.setTexture(texKey)
        .setPosition(X, Y + frame * 2)
        .setFlipX(a.dir < 0)
        .setDepth(100 + Y);
      // Expressive squash & stretch when running
      const sx =
        a.moving && !reduced ? 1 + 0.045 * Math.sin(t * 16 + a.id) : 1;
      const sy =
        a.moving && !reduced ? 1 - 0.045 * Math.sin(t * 16 + a.id) : 1;
      im.setDisplaySize(57 * sx, 80 * sy);
      const limp =
        a === p && r.missingShoe && p.moving && !reduced
          ? Math.sin(t * 14) * 7
          : 0;
      im.setAlpha(a.used ? 0.45 : 1).setAngle(
        a === p && r.slide > t ? 65 : limp,
      );
      g.fillStyle(0x11081e, 0.6).fillEllipse(X, Y + 8, 54, 22);
      g.lineStyle(
        3,
        a === p ? 0xffdc46 : foe ? 0xff395e : 0x41eed2,
        0.9,
      ).strokeEllipse(X, Y + 8, 52, 21);
      if (a === p && r.dash > t && !reduced) {
        this.ghostTimer -= dt;
        if (this.ghostTimer <= 0) {
          this.ghostTimer = 0.07;
          const gh = this.add
            .image(X, Y, texKey)
            .setOrigin(0.5, 0.79)
            .setDisplaySize(57, 80)
            .setFlipX(a.dir < 0)
            .setTint(0xffdf45)
            .setAlpha(0.5)
            .setDepth(90 + Y);
          this.ghosts.push({ im: gh, life: 0.25, max: 0.25 });
        }
      }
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
        if (a.until > t) {
          im.setAngle(Math.sin(t * 18) * 12);
          // Orbiting dizzy stars above stunned pursuer
          if (!reduced)
            for (let s = 0; s < 3; s++) {
              const ang = t * 6 + (s * Math.PI * 2) / 3;
              fx.fillStyle(0xffe966, 0.95).fillCircle(
                X + Math.cos(ang) * 20,
                Y - 68 + Math.sin(ang) * 7,
                4,
              );
            }
        } else im.setAngle(0);
        // Manager lunge fiery trail
        if (a.id === 9 && r.bossLungeUntil > t && !reduced) {
          g.lineStyle(4, 0xff4966, 0.85).strokeEllipse(X, Y + 8, 66, 28);
        }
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
    // Update shockwaves, particles, ghosts, popups, and comic speech bubbles
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.life -= dt;
      if (w.life <= 0) {
        this.waves.splice(i, 1);
        continue;
      }
      const prog = 1 - w.life / w.max;
      fx.lineStyle(6 * (1 - prog), w.color, 1 - prog).strokeCircle(
        w.x,
        w.y,
        w.maxR * prog,
      );
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 180 * dt;
      fx.fillStyle(pt.color, pt.life / pt.max).fillCircle(
        pt.x,
        pt.y,
        pt.size * (pt.life / pt.max),
      );
    }
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const gh = this.ghosts[i];
      gh.life -= dt;
      if (gh.life <= 0) {
        gh.im.destroy();
        this.ghosts.splice(i, 1);
      } else {
        gh.im.setAlpha(0.45 * (gh.life / gh.max));
      }
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pp = this.popups[i];
      pp.life -= dt;
      if (pp.life <= 0) {
        pp.el.destroy();
        this.popups.splice(i, 1);
      } else {
        pp.el.y -= 42 * dt;
        pp.el.setAlpha(Math.min(1, (pp.life / pp.max) * 1.4));
      }
    }
    for (const [actorId, b] of this.bubbles) {
      b.life -= dt;
      if (b.life <= 0) {
        b.box.destroy();
        this.bubbles.delete(actorId);
        continue;
      }
      const actor =
        actorId === r.p.id
          ? r.p
          : r.enemies.find((e) => e.id === actorId) ||
            r.cast.find((c) => c.id === actorId);
      if (actor) {
        b.box.setPosition(actor.x * S, actor.y * S - 88);
        b.box.setAlpha(Math.min(1, b.life * 2.5));
      }
    }
    // Atmospheric radial blackout with glowing pursuer eyes and EXIT beacon
    this.darkOverlay.setVisible(r.event === 0);
    if (r.event === 0) {
      this.darkOverlay.setPosition(p.x * S, p.y * S - 10);
      // Glowing eyes on nearby pursuers pierce the dark
      for (const e of r.enemies) {
        if (!e.active) continue;
        const ex = e.x * S,
          ey = e.y * S - 42;
        topFx
          .fillStyle(0xff3553, 0.95)
          .fillCircle(ex - 6, ey, 3.5)
          .fillCircle(ex + 6, ey, 3.5);
      }
      // Pulsing neon green EXIT sign pierces the dark
      topFx
        .lineStyle(4, 0x56ffb6, 0.7 + 0.3 * Math.sin(t * 8))
        .strokeRoundedRect(12 * S - 76, 1 * S - 22, 152, 44, 10);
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
  for (const kind of [
    "mic",
    "fruit",
    "energy",
    "clock",
    "banana",
    "slipper",
    "cap",
  ] as const)
    jobs.push(preload("p-" + kind, pickupArt(kind)));
  for (let id = 0; id < 12; id++)
    for (const frame of [-1, 0, 1]) {
      const key = id + "-" + frame;
      jobs.push(preload(key, person(id, frame, id < 3 ? "run" : "normal")));
      if (id < 3)
        jobs.push(preload(key + "bare", person(id, frame, "run", true)));
    }
  for (let id = 0; id < 3; id++) {
    jobs.push(preload(id + "-panic", person(id, 0, "panic", false)));
    jobs.push(preload(id + "-panicbare", person(id, 0, "panic", true)));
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
