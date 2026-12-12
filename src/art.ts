declare const __LOCAL__: boolean;
const photos: string[] = [];
export async function costume() {
  if (!__LOCAL__) return;
  const img = new Image();
  img.src = "/costume";
  await img.decode();
  [
    [328, 253, 135, 178, 0.36],
    [836, 266, 132, 171, -0.13],
    [1375, 272, 128, 171, 0],
  ].forEach(([x, y, w, h, r]) => {
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 200;
    const g = c.getContext("2d")!;
    g.translate(80, 100);
    g.beginPath();
    g.ellipse(0, 0, 80, 100, 0, 0, 7);
    g.clip();
    g.scale(160 / w, 200 / h);
    g.rotate(-r);
    g.drawImage(img, -x, -y);
    photos.push(c.toDataURL());
  });
}
export const svg = (w: number, h: number, s: string) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`,
  );
const ink = "#200f30";
const path = (d: string, c: string, w = 4) =>
  `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const oval = (x: number, y: number, w: number, h: number, c: string, b = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${ink}" stroke-width="${b}"/>`;
const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  c: string,
  r = 8,
  b = 0,
) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${ink}" stroke-width="${b}"/>`;
const gold = "#ffcd47",
  skin = "#ffb27b";
export type Mood = "normal" | "run" | "panic" | "win" | "skill";
export function person(
  i: number,
  frame = 0,
  mood: Mood = "normal",
  missingShoe = false,
) {
  const girl = (i >= 3 && i <= 8) || i === 11,
    specs = i === 1 || i === 11,
    boss = i === 9,
    guard = i === 10,
    cool = i === 2;
  const shirt = [
    "#302035",
    "#ac174c",
    "#432132",
    "#ff68af",
    "#392951",
    "#fff7ea",
    "#7950b2",
    "#ff344a",
    "#ffa4ce",
    "#ed3d4a",
    "#4571ba",
    "#288589",
  ][i];
  const hair = girl
    ? ["#442043", "#251d48", "#743738", "#282246", "#592035", "#952e5b"][
        i - 3
      ] || "#351331"
    : ink;
  const legs = [-1, 1]
    .map(
      (a) =>
        `<g transform="rotate(${a * frame * 29} 100 222)">` +
        box(87 + a * 23, 211, 29, 54, "#312346", 6, 5) +
        box(
          82 + a * 29,
          253,
          41,
          19,
          missingShoe && a === 1 ? skin : "#fff5df",
          9,
          5,
        ) +
        box(
          84 + a * 29,
          263,
          37,
          5,
          missingShoe && a === 1 ? "#ec795c" : gold,
        ) +
        "</g>",
    )
    .join("");
  const arms = (mood === "run" && i < 3 ? [-1] : [-1, 1])
    .map(
      (a) =>
        `<g transform="rotate(${-a * frame * 32} ${100 + a * 43} 175)">` +
        oval(100 + a * 50, 190, 18, 29, shirt, 5) +
        oval(100 + a * 55, 212, 15, 17, skin, 5) +
        box(87 + a * 55, 193, 26, 9, gold, 4, 2) +
        "</g>",
    )
    .join("");
  const body =
    legs +
    arms +
    path("M52 227 Q45 149 99 147 Q151 144 151 227 Q108 241 52 227Z", shirt, 6) +
    path("M71 155 L100 201 L130 155", skin) +
    (i < 3
      ? path(
          "M56 167L87 193L73 197L95 227M144 167L115 193L128 197L107 227",
          "none",
          3,
        ) +
        Array.from(
          { length: 6 },
          (_, j) =>
            `<g transform="translate(${j < 3 ? 63 : 137} ${178 + (j % 3) * 19})">` +
            path("M-7 6Q10 0 1 -7Q-9 -5 -2 0L5 3", gold, 1) +
            "</g>",
        ).join("") +
        '<path d="M76 171Q100 220 124 171" fill="none" stroke="#ffe078" stroke-width="6"/>' +
        oval(100, 205, cool ? 15 : 9, cool ? 15 : 9, gold, 3) +
        oval(97, 201, 4, 4, "white")
      : girl
        ? path(
            "M62 190L42 238Q100 251 158 238L138 190Q104 165 100 191Q86 169 62 190",
            shirt,
          )
        : box(53, 209, 94, 14, ink) + box(86, 208, 28, 16, gold, 2));
  let head =
    (girl ? box(15, 31, 170, 156, hair, 58, 6) : "") +
    oval(26, 112, 17, 22, skin, 5) +
    oval(174, 112, 17, 22, skin, 5) +
    path(
      "M28 91Q22 18 102 21Q178 21 172 91L173 128C168 188 39 188 27 128Z",
      skin,
      6,
    ) +
    path(
      "M33 128Q42 164 113 159Q151 156 166 136Q144 172 93 169Q43 166 33 128",
      "#ec795c",
      0,
    ) +
    oval(51, 128, 14, 7, "#fd806a") +
    oval(149, 128, 14, 7, "#fd806a");
  head += girl
    ? path(
        "M22 128Q-7 15 81 15Q170 -3 182 78L177 141Q153 81 106 50Q84 85 42 91Z",
        hair,
      )
    : i === 0
      ? path(
          "M29 103L17 80L23 56L10 53L36 38L26 24L67 29Q89 5 141 9L134 22L170 16Q199 61 166 101L150 66Q94 82 57 60L43 104Z",
          hair,
        ) + path("M46 41L89 21L77 38L138 23Q107 52 46 41", "#584273", 0)
      : i === 1
        ? oval(101, 23, 30, 20, ink) +
          path(
            "M30 105Q-2 47 57 28Q97 6 146 31Q189 45 170 103L151 74Q135 31 103 43Q64 27 44 99Z",
            hair,
          )
        : path(
            "M26 99Q6 17 99 14Q194 17 174 99L155 72L136 57Q93 65 64 57L42 76Z",
            hair,
          ) + path("M49 46Q72 17 132 32L107 36L118 42Z", "#554068", 0);
  if (i === 3)
    head +=
      path("M29 97Q20 30 76 34L84 68Q41 67 29 97", hair, 3) +
      oval(42, 53, 12, 10, "#ff81b0", 3);
  if (i === 4)
    head +=
      path("M151 43Q201 12 188 96L171 63Z", hair, 4) +
      box(150, 36, 13, 22, "#6debf2", 4);
  if (i === 5)
    head += oval(56, 25, 29, 22, hair, 5) + oval(147, 25, 29, 22, hair, 5);
  if (i === 6)
    head += path(
      "M48 72L68 42L121 37L153 83L111 79L104 65L96 80L49 85Z",
      hair,
      0,
    );
  if (i === 7)
    head += path("M34 70Q87 6 165 60L164 74Q90 22 34 84Z", "#ffe996", 3);
  if (i === 8)
    head += oval(100, 23, 35, 22, hair, 5) + path("M60 49L140 30", "none", 4);
  for (const x of [68, 132]) {
    const a = x === 68 ? 1 : -1;
    head += `<g transform="translate(${x} 107) scale(${a} 1)">`;
    head += girl
      ? oval(0, 0, 10, 15, ink) +
        oval(-3, -5, 4, 5, "white") +
        path("M-15 -12L-7 -8L4 -12", "none")
      : i === 1
        ? path("M-11 3Q0 -12 12 3", "none", 6)
        : oval(0, 0, 14, 16, "#fff6dc", 3) +
          oval(3, 1, 8, 12, ink) +
          oval(1, -4, 3, 4, "white");
    head += path(
      i === 0 || boss
        ? "M-17 -23L15 -17Q10 -29 -17 -23"
        : "M-13 -23Q-3 -30 12 -23",
      "none",
      6,
    );
    if (specs || cool || guard)
      head +=
        box(-27, -16, 53, 37, cool || guard ? ink : "none", 12, 6) +
        path("M-19 8L-4 -9H6L-8 9", "#a4e3ff", 0);
    head += "</g>";
  }
  if (specs || cool || guard) head += box(91, 96, 18, 6, ink);
  head += path("M98 115L94 121L103 122", "none", 3);
  if (mood === "normal" || girl || i >= 9)
    head +=
      i === 1 || i === 0
        ? path("M73 133Q99 142 130 128Q121 158 94 153Q77 152 73 133", "white") +
          path("M84 146Q105 151 120 140", "none", 2)
        : girl
          ? path("M90 137Q102 148 111 136", "#f04463", 3)
          : path("M80 140Q102 146 119 134", "none", 5);
  if (boss)
    head += path("M100 127Q76 121 63 143L100 135L137 143Q120 120 100 127", ink);
  if (guard)
    head +=
      box(21, 19, 158, 52, "#4069bf", 15, 6) +
      box(12, 58, 176, 22, ink) +
      oval(100, 43, 15, 15, gold);
  if (girl)
    head += oval(27, 136, 6, 11, gold, 2) + oval(173, 136, 6, 11, gold, 2);
  if (mood === "run")
    head +=
      path("M83 145 Q100 127 119 145Z", ink, 4) +
      path("M166 82Q180 100 170 103Q159 101 166 82", "#8eeaff", 2);
  if (mood === "panic") {
    head +=
      oval(100, 141, 12, 17, ink, 3) +
      path("M167 75Q190 103 174 106Q159 105 167 75", "#8eeaff", 2);
  } else if (mood === "win") {
    head +=
      path("M58 109L70 102L81 108M120 108L132 101L143 107", "none", 6) +
      path("M80 136Q102 170 124 134Z", "#fff5dd", 4);
  } else if (mood === "skill") {
    head +=
      path("M49 88L82 99M118 99L151 88", "none", 8) +
      path("M80 136Q106 145 128 131", "none", 5);
  }
  if (photos[i])
    head = `<image href="${photos[i]}" x="23" y="0" width="154" height="181"/>`;
  let prop =
    boss || i === 8
      ? box(135, 188, 42, 80, "#fff3c9", 2, 3) +
        [201, 211, 221, 231].map((y) => box(141, y, 30, 4, ink)).join("")
      : i === 4 || i === 11
        ? box(130, 172, 36, 52, "#509ada", 6, 5)
        : i === 5
          ? box(143, 170, 18, 52, ink) + oval(152, 170, 18, 19, "#bcc2fd", 4)
          : "";
  if (mood === "run" && i < 3) prop += oval(149, 187, 18, 22, shirt, 4);
  if (mood === "run" && i === 0)
    prop +=
      path("M151 200Q123 190 105 205", "none", 16) +
      oval(104, 204, 15, 12, skin, 3) +
      oval(104, 207, 6, 6, gold, 2);
  if (mood === "run" && i === 1)
    prop +=
      `<g transform="rotate(-20 148 196)">` +
      box(143, 178, 15, 56, ink, 5, 3) +
      oval(150, 171, 19, 23, "#c5cede", 4) +
      path("M136 166L163 178M137 158L166 171", "none", 2) +
      oval(148, 207, 13, 12, skin, 3) +
      `</g>`;
  if (mood === "run" && i === 2)
    prop +=
      path("M130 185L171 173L186 212L147 225Z", "#9c643c", 4) +
      path("M151 182L160 218M137 191L150 187M166 184L176 204", "none", 3) +
      path("M170 163L181 137L198 148L190 173Z", "#c8ddab", 2) +
      path("M181 153L187 158", "none", 2) +
      path("M174 230L190 221L199 244L181 250Z", "#d7e2b5", 2);
  if (i === 3)
    prop +=
      `<g transform="rotate(-20 155 216)">` +
      box(137, 186, 23, 65, "#ffdf58", 11, 4) +
      path("M140 208Q149 193 157 208L153 220L145 220Z", "#f58b42", 3) +
      `</g>`;
  if (i === 6)
    prop +=
      box(126, 209, 69, 36, "#c5d5ed", 5, 4) +
      path("M136 209L131 183L117 183", "none", 5) +
      oval(140, 254, 9, 9, ink) +
      oval(182, 254, 9, 9, ink) +
      box(146, 186, 21, 25, "#fae6be", 3, 2) +
      oval(176, 203, 12, 6, "#ff768e", 2);
  if (i === 7)
    prop +=
      path("M79 162L101 207L122 161", "none", 4) +
      box(86, 202, 31, 36, "#fff0c9", 3, 3) +
      box(91, 210, 21, 7, "#ed4c77", 1) +
      box(91, 222, 21, 3, ink, 1);
  return svg(
    200,
    280,
    body +
      `<g transform="rotate(${frame * 6 + (i === 0 ? -6 : i === 1 ? 5 : 0)} 100 150)">` +
      head +
      "</g>" +
      prop,
  );
}
export function room() {
  let s =
    `<defs><radialGradient id="gl"><stop stop-color="#b22cbe"/><stop offset="1" stop-color="#110b35"/></radialGradient><linearGradient id="so" x2="0" y2="1"><stop stop-color="#ff578c"/><stop offset=".08" stop-color="#c51d69"/><stop offset="1" stop-color="#380d48"/></linearGradient></defs>` +
    box(0, 0, 1400, 800, "url(#gl)", 0);
  for (let x = 0; x < 1400; x += 70)
    for (let y = 0; y < 510; y += 70)
      s +=
        path(`M${x} ${y}l35 -35 35 35 -35 35Z`, "#220f4c55", 2) +
        oval(x, y, 3, 3, "#c964ea");
  for (let a of [0, 1]) {
    s += `<g transform="translate(${a * 1400} 0) scale(${a ? -1 : 1} 1)">`;
    for (let i = 0; i < 4; i++)
      s += `<path d="M${140 + i * 59} -10L${10 + i * 59} 240L${140 + i * 59} 480" fill="none" stroke="${i % 2 ? "#fd4ae9" : "#38eaff"}" stroke-width="10"/>`;
    for (let y of [160, 350, 540])
      s +=
        box(6, y - 99, 211, 214, ink, 30, 6) +
        oval(111, y, 90, 90, "#6e38df", 7) +
        oval(111, y, 74, 74, "#351961", 7) +
        oval(111, y, 37, 37, "#bc47e4", 10) +
        oval(111, y, 26, 26, ink);
    s +=
      path("M200 0L700 590L320 590Z", "#60c8ff27", 0) +
      path("M500 0L600 490L137 490Z", "#f074ff25", 0) +
      "</g>";
  }
  s += box(65, 376, 1270, 354, "url(#so)", 80, 12);
  for (let j = 0; j < 16; j++)
    s += box(86 + j * 77, 398, 74, 241, "url(#so)", 35, 3);
  // A karaoke room has a screen, acoustic panels and a table full of ordinary clutter.
  s +=
    box(450, 65, 500, 245, "#050b17", 22, 10) +
    box(461, 77, 478, 218, "#192843", 12);
  for (let j = 0; j < 20; j++)
    s += box(
      484 + j * 22,
      223 - Math.sin(j * 1.7) * 35,
      10,
      42 + Math.sin(j * 1.7) * 35,
      j % 3 ? "#47cfc6" : "#de71b5",
      3,
    );
  s += path("M540 38L860 38L822 55L578 55Z", "#ab844b", 3);
  for (let j = 0; j < 6; j++) s += oval(590 + j * 44, 54, 6, 9, "#ffe8ae");
  return svg(
    1400,
    800,
    s +
      box(32, 585, 1336, 124, "url(#so)", 40, 9) +
      box(0, 471, 155, 238, "url(#so)", 52, 9) +
      box(1245, 471, 155, 238, "url(#so)", 52, 9) +
      oval(701, 790, 446, 34, "#0b081b88") +
      path("M322 715L1095 715L1180 800H238Z", "#936d55", 7) +
      path("M331 720L1086 720L1144 781H272Z", "#241e39", 3) +
      oval(700, 749, 119, 29, "#d8d8e1", 3) +
      oval(700, 745, 104, 22, "#fff0cc", 2) +
      path("M635 750L660 719L690 750Z", "#ff5870", 3) +
      path("M694 750L722 719L747 750Z", "#ff6987", 3) +
      oval(768, 742, 17, 12, "#b3d066", 2) +
      box(900, 698, 76, 66, "#9aabc5", 9, 4) +
      oval(938, 701, 38, 10, "#e1edff", 3) +
      path("M921 703L938 669L950 673L940 707", "#578978", 4) +
      box(430, 732, 61, 29, "#efd7ba", 5, 3) +
      path("M443 733L452 712L469 733", "#fff9e7", 2) +
      `<g transform="rotate(-15 544 753)">` +
      box(519, 748, 57, 12, "#1a162b", 5, 3) +
      oval(582, 754, 13, 15, "#afb5d0", 3) +
      `</g>`,
  );
}
// Draw on the cached floor, never in the collision loop.
export function furniture(
  g: CanvasRenderingContext2D,
  kind: number,
  zone: number,
) {
  const accent = ["#20dec1", "#bf81ff", "#ff559a"][zone];
  function rect(x: number, y: number, w: number, h: number, c: string, r = 5) {
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  }
  function dot(x: number, y: number, r: number, c: string) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  rect(1, 8, 54, 47, "#150d29");
  if (kind === 0) {
    rect(2, 3, 52, 45, accent, 9);
    rect(5, 6, 46, 39, "#561645", 8);
    rect(8, 6, 40, 12, "#b83171");
    rect(10, 6, 36, 3, "#ff86ad");
    for (const x of [9, 29]) rect(x, 21, 18, 20, "#e04b80");
    for (const x of [2, 46]) rect(x, 19, 8, 24, accent);
  } else if (kind === 1) {
    rect(3, 3, 50, 44, "#6b3658");
    rect(5, 4, 46, 39, "#392445");
    dot(26, 24, 17, "#a394ae");
    dot(26, 22, 15, "#ffefcd");
    for (const [x, y, c] of [
      [19, 18, "#70ce65"],
      [31, 24, "#ee3f9e"],
      [23, 29, "#ff8d30"],
      [29, 15, "#fcce53"],
    ] as const) {
      dot(x, y, 6, c);
      dot(x - 2, y - 2, 2, "#fffbb7");
    }
    rect(43, 14, 6, 16, "#52dbbf");
    rect(44, 10, 4, 6, "#b2f2d6");
  } else if (kind === 2) {
    rect(2, 0, 52, 48, "#1a102a");
    rect(5, 2, 46, 36, accent);
    rect(7, 4, 42, 32, "#1d1431");
    for (let i = 0; i < 8; i++) {
      const h = 7 + Math.sin(i * 2) * 6;
      rect(10 + i * 4.6, 31 - h, 3, h, i % 2 ? "#ee4c9c" : "#34fbdc", 1);
    }
    rect(10, 8, 24, 3, "#ffec87");
    rect(10, 13, 35, 2, "#b899fd");
    rect(17, 41, 22, 3, accent);
  } else {
    rect(4, 1, 48, 48, "#51325f");
    rect(7, 3, 42, 42, "#150f27");
    dot(27, 25, 18, accent);
    dot(27, 25, 16, "#2b154d");
    dot(27, 25, 11, "#523577");
    dot(27, 25, 7, "#100e26");
    dot(43, 7, 2, "#fff783");
  }
}

const materials = [
  {
    floor: "#182c3a",
    seam: "#3b5260",
    wall: "#233a65",
    trim: "#a8c8d8",
    light: "#60dbe5",
    seat: "#76416e",
  },
  {
    floor: "#382a27",
    seam: "#63473c",
    wall: "#592735",
    trim: "#c39057",
    light: "#ffc785",
    seat: "#8d3343",
  },
  {
    floor: "#322530",
    seam: "#6a535d",
    wall: "#54233e",
    trim: "#d6b575",
    light: "#edb0ca",
    seat: "#9b355b",
  },
];
export function drawClubTile(
  g: CanvasRenderingContext2D,
  o: {
    x: number;
    row: number;
    zone: number;
    map: number;
    blocked: boolean;
    prop?: number;
    size?: number;
  },
) {
  const { x, row, zone, blocked, prop } = o,
    size = o.size ?? 56;
  const m = materials[((o.map % 3) + 3) % 3];
  g.save();
  g.scale(size / 56, size / 56);
  g.fillStyle = m.floor;
  g.fillRect(0, 0, 56, 56);
  // Zone-specific architectural storytelling: marble lobby, neon karaoke, plush VIP.
  if (!blocked) {
    if (zone === 0) {
      if ((x + row) % 2 === 0) {
        g.fillStyle = "#ffffff0d";
        g.fillRect(0, 0, 56, 56);
      }
      if (x >= 11 && x <= 13) {
        g.fillStyle = "#8a1c4288";
        g.fillRect(0, 0, 56, 56);
        if (x === 11 || x === 13) {
          g.fillStyle = "#f2c96b99";
          g.fillRect(x === 11 ? 2 : 51, 0, 3, 56);
        }
      }
    } else if (zone === 1) {
      if (row % 6 === 3) {
        g.fillStyle = m.light + "1a";
        g.fillRect(0, 24, 56, 8);
      }
    } else {
      g.fillStyle = "#2b0c2e28";
      g.fillRect(0, 0, 56, 56);
      g.strokeStyle = "#f2c96b1c";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(28, 4);
      g.lineTo(52, 28);
      g.lineTo(28, 52);
      g.lineTo(4, 28);
      g.closePath();
      g.stroke();
    }
  }
  g.strokeStyle = m.seam;
  g.lineWidth = 0.38;
  g.strokeRect(0.5, 0.5, 55, 55);
  // Quiet marble veins or parquet grain give materials detail without obscuring paths.
  g.globalAlpha = 0.22;
  g.beginPath();
  g.moveTo(0, 13 + ((x * 7 + row * 3) % 21));
  g.lineTo(24, 29);
  g.lineTo(56, o.map === 1 ? 31 : 9);
  g.stroke();
  if (o.map === 1) {
    g.beginPath();
    g.moveTo(0, 43);
    g.lineTo(56, 43);
    g.stroke();
  }
  g.globalAlpha = 1;
  if (blocked && prop !== undefined) {
    furniture(g, prop, zone);
    // Table details are contained in the collision tile.
    if (prop === 1) {
      g.fillStyle = "#bcd7e8";
      g.fillRect(5, 9, 7, 13);
      g.fillStyle = "#fff6da";
      g.fillRect(6, 9, 5, 3);
      g.fillStyle = "#e3cda9";
      g.fillRect(35, 33, 12, 6);
      g.fillStyle = "#fff6da";
      g.fillRect(38, 30, 5, 5);
    }
  } else if (blocked) {
    g.fillStyle = "#0b101c";
    g.fillRect(0, 3, 56, 53);
    g.fillStyle = m.trim;
    g.fillRect(1, 1, 54, 40);
    g.fillStyle = m.wall;
    g.fillRect(3, 4, 50, 32);
    g.strokeStyle = "#ffffff20";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(3, 4);
    g.lineTo(53, 36);
    g.moveTo(53, 4);
    g.lineTo(3, 36);
    g.stroke();
    g.fillStyle = m.trim;
    g.beginPath();
    g.arc(28, 20, 2, 0, 7);
    g.fill();
    g.shadowBlur = 10;
    g.shadowColor = m.light;
    g.fillStyle = m.light;
    g.fillRect(3, 2, 50, 2);
    g.fillRect(0, 40, 56, 2);
    g.shadowBlur = 0;
    g.fillStyle = "#ffffff12";
    g.fillRect(3, 42, 50, 2);
    if (x % 7 === 2 && row % 6 === 0) {
      g.fillStyle = "#221e29";
      g.fillRect(4, 2, 48, 51);
      g.strokeStyle = m.trim;
      g.strokeRect(6, 4, 44, 47);
      g.fillStyle = "#587d8e";
      g.fillRect(12, 10, 12, 25);
      g.fillStyle = "#b5edf040";
      g.fillRect(14, 12, 4, 21);
      g.fillStyle = "#fce4b4";
      g.fillRect(43, 25, 3, 9);
      g.font = "bold 9px Arial";
      g.textAlign = "center";
      g.fillText(
        String(101 + Math.floor(row / 6) * 3 + Math.floor(x / 7)),
        31,
        46,
      );
    } else if ((x + Math.floor(row / 6)) % 7 === 0) {
      g.fillStyle = "#0d1724";
      g.fillRect(7, 9, 42, 22);
      g.fillStyle = m.trim;
      g.font = "bold 12px Arial";
      g.textAlign = "center";
      g.fillText("VIP", 28, 25);
    }
  } else {
    if (x === 2 || x === 22) {
      g.fillStyle = m.trim;
      g.fillRect(x === 2 ? 1 : 52, 0, 2, 56);
    }
    if (row % 6 === 0) {
      g.fillStyle = "#143d3c";
      g.fillRect(13, 11, 30, 33);
      g.strokeStyle = "#86ebc8";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(20, 29);
      g.lineTo(28, 21);
      g.lineTo(36, 29);
      g.moveTo(28, 21);
      g.lineTo(28, 36);
      g.stroke();
    }
    // Subtle doorway light spill, already baked into cached floor textures.
    if (row % 6 === 1 && x % 7 === 3) {
      const glow = g.createLinearGradient(0, 0, 0, 56);
      glow.addColorStop(0, m.light + "36");
      glow.addColorStop(1, m.light + "00");
      g.fillStyle = glow;
      g.fillRect(0, 0, 56, 56);
    }
  }
  g.restore();
}

/** Small cached overlays. Animate alpha or angle in Phaser, never regenerate per frame. */
export function venueAccent(
  kind:
    | "disco"
    | "screen"
    | "guest"
    | "plant"
    | "receipt"
    | "chandelier"
    | "staff"
    | "search"
    | "birthday"
    | "desk"
    | "toilet"
    | "sofa",
) {
  if (kind === "disco")
    return svg(
      120,
      120,
      `<defs><radialGradient id="a"><stop stop-color="#ed89ff" stop-opacity=".32"/><stop offset="1" stop-color="#ed89ff" stop-opacity="0"/></radialGradient></defs><circle cx="60" cy="60" r="60" fill="url(#a)"/>` +
        Array.from(
          { length: 8 },
          (_, i) =>
            `<circle cx="${60 + Math.cos(i * 0.785) * 35}" cy="${60 + Math.sin(i * 0.785) * 35}" r="3" fill="${i % 2 ? "#7deae2" : "#ed89ff"}" opacity=".45"/>`,
        ).join(""),
    );
  if (kind === "screen")
    return svg(
      240,
      135,
      box(1, 1, 238, 133, "#10192d", 9, 3) +
        box(8, 8, 224, 119, "#192d44", 6) +
        Array.from({ length: 24 }, (_, i) =>
          box(
            16 + i * 9,
            96 - Math.sin(i * 2) * 13,
            4,
            18 + Math.sin(i * 2) * 13,
            i % 2 ? "#71e0cc55" : "#e890c955",
            1,
          ),
        ).join("") +
        `<text x="120" y="28" fill="#f2cd75" font-size="10" font-family="Arial" text-anchor="middle">♪ BÀI CA CHIẾC VÍ ♪</text>` +
        `<text x="120" y="56" fill="#f8f0d9" font-weight="bold" font-size="14" font-family="Arial" text-anchor="middle">Tình anh như sóng Wi-Fi</text>` +
        `<text x="120" y="80" fill="#80f3d3" font-weight="bold" font-size="14" font-family="Arial" text-anchor="middle">Đến khi tính bill… mất kết nối!</text>`,
    );
  if (kind === "chandelier")
    return svg(
      240,
      200,
      `<defs><radialGradient id="ch"><stop stop-color="#ffdfa7" stop-opacity=".23"/><stop offset="1" stop-color="#ffdfa7" stop-opacity="0"/></radialGradient></defs><ellipse cx="120" cy="115" rx="118" ry="83" fill="url(#ch)"/>` +
        path(
          "M120 0V70M40 70Q42 104 120 104Q198 104 200 70M67 61Q68 88 120 88Q172 88 173 61",
          "none",
          6,
        ) +
        `<path d="M120 0V70M40 70Q42 104 120 104Q198 104 200 70M67 61Q68 88 120 88Q172 88 173 61" stroke="#d6ae5f" stroke-width="4" fill="none"/>` +
        [40, 67, 94, 120, 146, 173, 200]
          .map((x, i) => {
            const y = 94 + Math.sin(i * 0.52) * 19;
            return (
              `<path d="M${x} ${y}v${21 + (i % 3) * 10}" stroke="#d6ae5f" stroke-width="2"/>` +
              path(
                `M${x} ${y + 16 + (i % 3) * 10}l-8 15 8 18 8-18Z`,
                "#e2f3ed",
                1,
              ) +
              oval(x, 65, 7, 12, "#fff0b1", 1)
            );
          })
          .join("") +
        path("M120 109L104 152L120 185L136 152Z", "#fff0bd", 2),
    );
  if (kind === "toilet")
    return svg(
      140,
      62,
      box(2, 2, 136, 58, "#1d3e43", 8, 3) +
        `<text x="52" y="42" text-anchor="middle" fill="#ebf9e8" font-weight="bold" font-family="Arial" font-size="31">WC</text>` +
        path("M93 31H122M113 22L123 31L113 40", "none", 4),
    );
  if (kind === "desk")
    return svg(
      260,
      170,
      oval(130, 152, 126, 15, "#080c1a55") +
        box(10, 55, 240, 95, "#4e293a", 8, 4) +
        box(10, 52, 240, 20, "#bca27b", 5, 4) +
        box(20, 80, 220, 59, "#6c3c43", 4, 2) +
        path("M45 82V137M74 82V137M187 82V137M216 82V137", "none", 2) +
        `<text x="130" y="105" text-anchor="middle" fill="#ffdf9d" font-family="Arial" font-size="15" font-weight="bold">LỄ TÂN</text><text x="130" y="126" text-anchor="middle" fill="#f5d7ad" font-family="Arial" font-size="9">CƯỜI TƯƠI · TÍNH ĐỦ</text>` +
        box(29, 12, 74, 43, "#192c3d", 5, 3) +
        box(36, 19, 60, 29, "#4f7e88", 3) +
        box(56, 55, 22, 6, "#d4be91", 1) +
        box(181, 28, 39, 30, "#eee5c7", 3, 2) +
        path("M186 34H215M186 41H215M186 48H207", "none", 2) +
        oval(143, 48, 12, 6, "#e7c889", 2) +
        oval(143, 43, 8, 8, "#e7c889", 2),
    );
  if (kind === "sofa")
    return svg(
      300,
      220,
      oval(150, 204, 143, 12, "#080c1a66") +
        box(7, 10, 286, 190, "#3e1e3c", 23, 5) +
        box(16, 17, 268, 53, "#a9476d", 16, 3) +
        [24, 88, 152, 216]
          .map((x) => box(x, 30, 59, 34, "#bd5b7e", 7, 2))
          .join("") +
        box(16, 53, 53, 139, "#a9476d", 13, 3) +
        box(231, 53, 53, 139, "#a9476d", 13, 3) +
        box(26, 80, 34, 46, "#bd5b7e", 6, 2) +
        box(26, 132, 34, 46, "#bd5b7e", 6, 2) +
        box(240, 80, 34, 46, "#bd5b7e", 6, 2) +
        box(240, 132, 34, 46, "#bd5b7e", 6, 2) +
        box(82, 91, 136, 101, "#090f20", 12, 4) +
        box(82, 84, 136, 101, "#9d8269", 12, 4) +
        box(88, 90, 124, 89, "#302538", 8, 2) +
        oval(138, 128, 33, 22, "#e6e1d1", 2) +
        path("M111 135L122 111L135 135Z", "#ff7988", 2) +
        path("M132 133L145 108L158 133Z", "#fa6381", 2) +
        oval(155, 137, 9, 7, "#a4c572", 2) +
        box(177, 102, 24, 32, "#a6bdcc", 4, 2) +
        oval(189, 102, 12, 5, "#e1edf1", 2) +
        path("M182 103L190 87L196 91L189 107", "#6a9b85", 2) +
        box(102, 156, 26, 13, "#d9c28e", 3, 2) +
        box(173, 152, 26, 12, "#eebb66", 3, 2) +
        path("M150 155L164 167", "none", 5) +
        oval(148, 153, 6, 7, "#a7b7cd", 2),
    );
  if (kind === "birthday")
    return svg(
      180,
      180,
      path("M24 47Q50 100 40 162M151 47Q124 100 139 162", "none", 2) +
        oval(24, 32, 21, 28, "#f375a4", 3) +
        oval(151, 32, 21, 28, "#69d6c5", 3) +
        path("M4 4L29 20L55 4L81 20L107 4L133 20L159 4L177 18", "none", 2) +
        [18, 70, 122]
          .map((x) => path(`M${x} 13l16 4-10 15Z`, "#f7cd64", 1))
          .join("") +
        box(32, 138, 116, 27, "#76535e", 8, 3) +
        oval(90, 137, 59, 15, "#e1c4b0", 3) +
        box(53, 101, 74, 36, "#f4b7c5", 8, 3) +
        oval(90, 101, 37, 12, "#fff1d6", 2) +
        [70, 90, 110]
          .map(
            (x) =>
              box(x, 78, 4, 21, "#6abfb6", 1, 1) +
              oval(x + 2, 74, 3, 6, "#ffe090", 1),
          )
          .join("") +
        `<text x="90" y="126" text-anchor="middle" font-size="10" font-family="Arial" font-weight="bold" fill="#682742">THÊM TUỔI, THÊM BILL</text>`,
    );
  if (kind === "staff")
    return svg(
      120,
      150,
      oval(60, 139, 39, 8, "#080c1a55") +
        box(38, 103, 16, 35, ink, 5, 2) +
        box(64, 103, 16, 35, ink, 5, 2) +
        box(32, 60, 57, 53, "#eee5d0", 10, 3) +
        path("M42 64L60 94L78 64V113H42Z", "#434b65", 2) +
        oval(60, 34, 25, 28, skin, 3) +
        path("M36 31Q24 2 58 3Q92 1 85 35L71 19L43 25Z", ink, 3) +
        path("M47 34L52 34M67 34L72 34M51 48Q61 55 70 47", "none", 3) +
        path("M86 79L106 68M33 80L17 63", "none", 10) +
        oval(99, 63, 19, 5, "#bcc5cf", 2) +
        box(91, 42, 8, 19, "#ead5aa", 2, 1) +
        box(103, 44, 8, 17, "#d8e5e9", 2, 1),
    );
  if (kind === "search")
    return svg(
      140,
      120,
      oval(70, 109, 57, 8, "#080c1a55") +
        path("M50 80L31 106H58L74 90M77 82L96 105H124", "none", 16) +
        path("M43 70Q62 39 91 55L113 79L91 95Z", "#8c7854", 4) +
        oval(49, 44, 25, 26, skin, 3) +
        path("M25 38Q10 10 41 13Q72 10 73 37L59 30L31 37Z", ink, 3) +
        path("M34 45H42M49 44H56", "none", 3) +
        path("M57 72L43 93L18 98", "none", 10) +
        oval(17, 99, 10, 6, skin, 2) +
        path("M96 75L105 89L127 84", "none", 10) +
        box(119, 64, 15, 23, "#70b9c5", 3, 2) +
        `<text x="103" y="32" text-anchor="middle" fill="#ffe2a0" font-family="Arial" font-size="24" font-weight="bold">?!</text>`,
    );
  if (kind === "plant")
    return svg(
      70,
      80,
      box(22, 48, 28, 28, "#b79968", 5, 3) +
        path("M36 52L34 21M36 44L19 30M36 39L53 20", "none", 4) +
        oval(19, 25, 15, 8, "#4b9678", 2) +
        oval(51, 21, 15, 9, "#77b395", 2) +
        oval(33, 14, 9, 14, "#3e8469", 2),
    );
  if (kind === "receipt")
    return svg(
      48,
      80,
      path("M6 3H42V74L36 69L30 74L24 69L18 74L12 69L6 74Z", "#fff1d1", 2) +
        [16, 24, 32, 40, 48, 60].map((y) => box(12, y, 24, 3, ink, 1)).join(""),
    );
  return svg(
    100,
    120,
    oval(51, 108, 39, 9, "#0a0b1d66") +
      box(24, 55, 52, 47, "#627a95", 14, 4) +
      oval(50, 35, 28, 31, "#ffc190", 4) +
      path("M23 28Q18 3 48 3Q82 2 80 30L65 20L34 25Z", ink, 3) +
      path(
        "M36 39Q42 31 48 39M56 39Q62 31 68 39M39 53Q52 65 65 52",
        "none",
        3,
      ) +
      path("M25 71L12 49M76 70L88 47", "none", 10) +
      box(80, 33, 10, 20, "#e5dbae", 3, 2),
  );
}

/** Custom thick-ink comic vector pickups to replace inconsistent OS emoji. */
export function pickupArt(
  kind: "mic" | "fruit" | "energy" | "clock" | "banana" | "slipper" | "cap",
) {
  const halo = (c: string) =>
    `<defs><radialGradient id="h"><stop stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="32" cy="34" r="30" fill="url(#h)"/>`;
  if (kind === "mic")
    return svg(
      64,
      64,
      halo("#ffdf45") +
        `<g transform="rotate(-28 32 34)">` +
        box(27, 29, 10, 28, "#312346", 4, 3) +
        box(28, 35, 8, 5, gold, 2) +
        oval(32, 21, 12, 13, "#ffdf45", 3) +
        path("M22 18H42M21 24H43", "none", 2) +
        oval(27, 15, 3, 3, "#fff9dc") +
        `</g>` +
        path("M50 10L52 16L58 18L52 20L50 26L48 20L42 18L48 16Z", "#fff5b8", 1),
    );
  if (kind === "fruit")
    return svg(
      64,
      64,
      halo("#ff6c8e") +
        oval(32, 46, 24, 10, "#d7e3ee", 3) +
        oval(32, 45, 19, 6, "#f7fbff") +
        path("M14 42Q32 10 50 42Z", "#38c46b", 3) +
        path("M18 40Q32 16 46 40Z", "#ff4f73", 2) +
        oval(28, 32, 2, 2, ink) +
        oval(36, 31, 2, 2, ink) +
        oval(32, 25, 2, 2, ink) +
        oval(44, 38, 7, 7, "#ffdf45", 2) +
        oval(20, 38, 6, 6, "#a463ff", 2),
    );
  if (kind === "energy")
    return svg(
      64,
      64,
      halo("#5ff6ff") +
        box(19, 12, 26, 42, "#243b6b", 6, 3) +
        box(21, 10, 22, 6, "#d5e4f0", 3, 2) +
        box(21, 22, 22, 22, "#39e8ef", 3) +
        path("M35 19L25 34H32L29 47L41 31H34Z", "#ffdf45", 2.5),
    );
  if (kind === "clock")
    return svg(
      64,
      64,
      halo("#ffe578") +
        oval(17, 15, 7, 7, "#ff587a", 3) +
        oval(47, 15, 7, 7, "#ff587a", 3) +
        oval(32, 35, 21, 21, gold, 3.5) +
        oval(32, 35, 16, 16, "#fff7df", 2) +
        path("M32 35V24M32 35L41 39", "none", 3.5) +
        oval(32, 35, 2.5, 2.5, "#ff3c66"),
    );
  if (kind === "banana")
    return svg(
      64,
      64,
      halo("#ffe74c") +
        path("M12 46Q22 22 33 18Q44 22 52 46Q39 40 33 32Q25 40 12 46Z", "#ffdf38", 3) +
        path("M20 48Q32 34 45 48Q32 42 20 48Z", "#ffe97a", 2.5) +
        box(29, 12, 7, 9, "#7a4a2a", 2, 2),
    );
  if (kind === "slipper")
    return svg(
      64,
      64,
      halo("#ffe97a") +
        `<g transform="rotate(-18 32 32)">` +
        box(19, 8, 26, 48, "#fff2c2", 12, 3.5) +
        path("M21 26Q32 16 43 26V36Q32 28 21 36Z", "#ffcf40", 3) +
        [25, 32, 39].map((x) => oval(x, 26, 2, 2, "#b37422")).join("") +
        `</g>`,
    );
  return svg(
    64,
    64,
    halo("#ffdf45") +
      oval(32, 32, 20, 20, "#ffae19", 3) +
      oval(32, 32, 15, 15, "#ffe464", 2) +
      path("M32 20L35 28L44 28L37 34L39 43L32 37L25 43L27 34L20 28L29 28Z", "#fff8dc", 1.5),
  );
}
