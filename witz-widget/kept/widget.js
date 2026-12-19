// Witz des Tages: ein Witz pro Tag. In "small" deckt ein Tipp die Pointe auf, ab "medium" steht sie gleich da.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

// Tage zählen: aus start.js, unverändert
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const JOKES = [
  ["Was macht ein Pirat am Computer?", "Er drückt die Enter-Taste."],
  ["Warum können Geister so schlecht lügen?", "Man sieht durch sie hindurch."],
  ["Was sagt ein großer Stift zum kleinen?", "Wachs-mal-stift!"],
  ["Was ist grün und klopft an die Tür?", "Ein Klopfsalat."],
  ["Was ist ein Bumerang, der nicht zurückkommt?", "Ein Stock."],
  ["Was sagt der Taschenrechner zum Schüler?", "Du kannst auf mich zählen."],
  ["Warum hat die Giraffe so einen langen Hals?", "Weil ihre Füße stinken."],
  ["Was macht ein Clown im Büro?", "Faxen."],
  ["Was ist weiß und stört beim Essen?", "Eine Lawine."],
  ["Wie heißt ein Spanier ohne Auto?", "Carlos."],
  ["Was ist gelb und kann nicht schwimmen?", "Ein Bagger."],
  ["Warum sitzen Programmierer im Dunkeln?", "Sie wollen keine Bugs anlocken."],
  ["Was machen Bienen im Fitnessstudio?", "Sie wollen Summ-Muskeln."],
  ["Warum ist das Mathebuch so traurig?", "Es hat zu viele Probleme."],
  ["Was ist ein Keks unter einem Baum?", "Ein schattiges Plätzchen."],
  ["Was liegt am Strand und nuschelt?", "Eine Nuschel."],
  ["Was sagt die Null zur Acht?", "Schicker Gürtel!"],
  ["Was ist klebrig und läuft durch die Wüste?", "Ein Karamel."],
  ["Was sagt ein Magnet zum anderen?", "Ich finde dich anziehend."],
  ["Was ist rot und schlecht für die Zähne?", "Ein Ziegelstein."],
];
const N = JOKES.length;

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" }, out = (margin, button) => VStack({ margin }, button), LOW = { horizontal: -4, bottom: -4 };
const ACCENT = P("#5D258B", "#D7B6FF");
const { ground, ink, t, second, main, quiet, tile, pair, box, root } = system({ ground: P("#E0C8FE", "#2E1C41"), well: P("#D5B2FF", "#3F2956"), ink: P("#261736", "#F5EEFF"), gray: P("#261736BF", "#F5EEFFB8"), accent: ACCENT, muted: P("#261736B8", "#F5EEFF9E") });
const pick = (ctx, back = 0) => (((dayOf(ctx.now, ctx.timeZone) + ctx.state.skip - back) % N) + N) % N;
const fix = n => Spacer({ minLength: n, maxHeight: n }), gap = n => Spacer({ minLength: n });

widget = {
  layout: 2,
  initialState: { skip: 0, rev: null },
  refreshMinutes: 720,   // der neue Witz kommt um Mitternacht über timeline
  leftOut: { medium: ["reveal"], large: ["reveal"], extraLarge: ["reveal"] },   // dort steht die Pointe schon da
  actions: {
    reveal(ctx, args) { ctx.state.rev = args.i; },
    next(ctx) { ctx.state.skip = (ctx.state.skip + 1) % N; ctx.state.rev = null; },
  },
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, i = pick(ctx), [q, a] = JOKES[i], label = "Witz Nr. " + (i + 1), shown = ctx.state.rev === i;
    const col = { ...root, design: "rounded", align: "leading", spacing: 0 };
    const setup = (size, o) => t(q, size, "semibold", { lineLimit: 2, ...LEFT, ...o });
    const punch = (size, o) => t(a, size, "bold", { color: ACCENT, accentable: true, lineLimit: 2, ...LEFT, ...o });
    if (f === "small") return VStack(col, second(label, 13), fix(6),
      shown ? punch(15, { lineLimit: 3, lineGap: 0 }) : setup(13, { lineLimit: 4, lineGap: 0 }), gap(4),
      out(LOW, shown ? main("Nächster", "next", undefined, { ...WIDE, height: 32 }) : main("Pointe", "reveal", { i }, { ...WIDE, height: 32 })));
    if (f === "medium") return HStack({ ...root, design: "rounded", align: "top", spacing: 12 },
      VStack({ align: "leading", spacing: 0, ...FULL }, setup(15, { lineLimit: 3 }), gap(6), punch(20, { lineLimit: 2, lineGap: 0 })),
      VStack({ align: "center", spacing: 0, width: 58, maxHeight: "infinity" },
        Gauge({ value: i + 1, min: 0, max: N, valueLabel: String(i + 1), label: "Witz", style: "circularCapacity", tint: ACCENT }), gap(8),
        out({ trailing: -4, bottom: -4 }, Button({ action: "next" }, Icon("arrow-clockwise", { label: "Nächster Witz", font: 17, weight: "semibold", color: ground, width: 40, height: 40, background: ink, clip: "circle" })))));
    const head = HStack({ spacing: 12 }, tile("smiley"), second(label, 15, LEFT));
    const card = VStack({ align: "leading", spacing: 4, ...LEFT }, second("Pointe", 13, LEFT), box({ ...LEFT, height: 100, margin: { horizontal: -4 } }, punch(28, { lineLimit: 2 })));
    const next = out(LOW, main("Nächster Witz", "next", undefined, WIDE));
    const before = n => VStack({ align: "leading", spacing: 8, ...LEFT }, second("Davor", 13, LEFT),
      Array.from({ length: n }, (_, k) => { const [x, y] = JOKES[pick(ctx, k + 1)]; return pair(x, y, 13, { lineLimit: 2 }); }));
    const top = [head, fix(12), setup(20, { height: 56 }), fix(12), card];
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, top, gap(12), next),
      VStack({ align: "leading", spacing: 0, ...FULL }, before(3)));
    if (f === "extraLarge") return VStack(col, top, fix(12), before(2), gap(8), next);
    return VStack(col, top, gap(12), next);
  },
  extraWide: ctx => widget.render(ctx),
};
