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
export function person(i: number, frame = 0) {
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
        box(82 + a * 29, 253, 41, 19, "#fff5df", 9, 5) +
        box(84 + a * 29, 263, 37, 5, gold) +
        "</g>",
    )
    .join("");
  const arms = [-1, 1]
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
  if (i === 5 || i === 8) head += oval(56, 25, 29, 22, hair, 5);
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
  if (photos[i])
    head = `<image href="${photos[i]}" x="23" y="0" width="154" height="181"/>`;
  const prop =
    boss || i === 8
      ? box(135, 188, 42, 80, "#fff3c9", 2, 3) +
        [201, 211, 221, 231].map((y) => box(141, y, 30, 4, ink)).join("")
      : i === 4 || i === 11
        ? box(130, 172, 36, 52, "#509ada", 6, 5)
        : i === 5
          ? box(143, 170, 18, 52, ink) + oval(152, 170, 18, 19, "#bcc2fd", 4)
          : "";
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
  return svg(
    1400,
    800,
    s +
      box(32, 585, 1336, 124, "url(#so)", 40, 9) +
      box(0, 471, 155, 238, "url(#so)", 52, 9) +
      box(1245, 471, 155, 238, "url(#so)", 52, 9),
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
