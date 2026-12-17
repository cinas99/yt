import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { FONTS } from "./fonts";
import { CAPS } from "./captions";

Object.entries(FONTS).forEach(([weight, b64]) => {
  const f = new FontFace("BC", Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)), { weight });
  (document as any).fonts.add(f); f.load();
});

const C = { land: "#DCE6DA", block: "#C7D4C5", road: "#FFFFFF", casing: "#AEBFAE", ave: "#FFE9A8", aveC: "#D6B65A", water: "#86C1DC", park: "#A3CF9B",
  ink: "#10222E", ink2: "#1B3646", line: "#3E6073", sign: "#FFD21F", blue: "#1F6BFF", red: "#E5342B", white: "#FFFFFF", mist: "#A9C4D1" };
const io = Easing.inOut(Easing.cubic), out = Easing.out(Easing.cubic);
const k = (t: number, a: number, b: number, x = 0, y = 1, e: (n: number) => number = io) =>
  interpolate(t, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const T = (p: React.SVGProps<SVGTextElement> & { s: number; w?: number }) => {
  const { s, w = 700, ...r } = p; return <text fontFamily="BC" fontSize={s} fontWeight={w} {...r} />;
};
const Svg: React.FC<{ bg: string; children: React.ReactNode }> = ({ bg, children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ background: bg, display: "block" }}>{children}</svg>
);

/* ---------- street map ---------- */
const CityMap = React.memo(() => {
  const xs: number[] = [], ys: number[] = [];
  for (let i = -15; i <= 15; i++) xs.push(i === 0 ? 0 : i * 200 + (random("x" + i) - 0.5) * 70);
  for (let j = -15; j <= 15; j++) ys.push(j === 0 ? 40 : j * 235 + (random("y" + j) - 0.5) * 80);
  const bl: React.ReactNode[] = [];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
    const x = xs[i] + 24, y = ys[j] + 24, w = xs[i + 1] - xs[i] - 48, hh = ys[j + 1] - ys[j] - 48, s = `${i}-${j}`;
    const cut = 0.3 + random("c" + s) * 0.4, g = 10;
    if (random("v" + s) > 0.5) {
      bl.push(<rect key={s + "a"} x={x} y={y} width={w} height={hh * cut - g} />, <rect key={s + "b"} x={x} y={y + hh * cut} width={w * 0.55 - g} height={hh * (1 - cut)} />, <rect key={s + "c"} x={x + w * 0.55} y={y + hh * cut} width={w * 0.45} height={hh * (0.6 - cut * 0.4)} />);
    } else bl.push(<rect key={s + "a"} x={x} y={y} width={w * cut - g} height={hh} />, <rect key={s + "b"} x={x + w * cut} y={y} width={w * (1 - cut)} height={hh * 0.62} />);
  }
  const X = 3100, Y = 3600, av = (a: number) => Math.abs(a % 3) === 0;
  const diag = "M-3150 -2197 L3150 1987";
  const river = "M900 -3700 C300 -2700 1150 -1900 640 -1100 C380 -650 520 -260 420 160 C330 560 -260 820 -560 1250 C-900 1750 -300 2500 -900 3700";
  const line = (v: number, i: number, vert: boolean, sw: number, c: string) => vert
    ? <line key={"v" + i + c} x1={v} x2={v} y1={-Y} y2={Y} stroke={c} strokeWidth={sw} /> : <line key={"h" + i + c} y1={v} y2={v} x1={-X} x2={X} stroke={c} strokeWidth={sw} />;
  return (
    <g transform="rotate(-14)">
      <rect x={-X * 1.6} y={-Y * 1.4} width={X * 3.2} height={Y * 2.8} fill={C.land} />
      <g fill={C.block}>{bl}</g>
      {xs.map((v, i) => line(v, i, true, 26, C.casing))}{ys.map((v, i) => line(v, i, false, 26, C.casing))}
      {xs.map((v, i) => line(v, i, true, 20, C.road))}{ys.map((v, i) => line(v, i, false, 20, C.road))}
      <path d={`M${xs[11] + 13} ${ys[10] + 13} H${xs[14] - 13} V${ys[13] - 13} H${xs[11] + 13} Z`} fill={C.park} />
      <path d={`M${xs[17] + 13} ${ys[19] + 13} H${xs[20] - 13} V${ys[21] - 13} H${xs[17] + 13} Z`} fill={C.park} />
      <path d={river} fill="none" stroke={C.water} strokeWidth={190} />
      {[[C.aveC, 46], [C.ave, 36]].map(([c, w]) => (
        <g key={String(c)}>
          {xs.map((v, i) => av(i - 15) && line(v, i, true, w as number, c as string))}
          {ys.map((v, i) => av(i - 15) && line(v, i, false, w as number, c as string))}
          <path d={diag} stroke={c as string} strokeWidth={w as number} fill="none" />
        </g>
      ))}
    </g>
  );
});
const MapAt: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x} ${y}) scale(${s})`}><CityMap /></g>;

const Dot: React.FC<{ x: number; y: number; t: number; s?: number; halo?: number }> = ({ x, y, t, s = 1, halo = 1 }) => {
  const p = (t * 0.8) % 1;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={150 * halo} fill={C.blue} opacity={0.16} />
    <circle r={50 + p * 100 * halo} fill="none" stroke={C.blue} strokeWidth={6} opacity={(1 - p) * 0.6} />
    <circle r={50} fill="#fff" /><circle r={37} fill={C.blue} />
  </g>;
};
const Sign: React.FC<{ a: string; b: string; y: number; size?: number }> = ({ a, b, y, size = 150 }) => (
  <g transform={`translate(540 ${y})`}>
    <rect x={-450} y={-190} width={900} height={380} rx={36} fill={C.sign} /><rect x={-434} y={-174} width={868} height={348} rx={24} fill="none" stroke={C.ink} strokeWidth={8} />
    <T s={size} w={800} textAnchor="middle" y={-16} fill={C.ink}>{a}</T><T s={size * 0.87} w={800} textAnchor="middle" y={122} fill={C.ink}>{b}</T>
  </g>
);
const Tag: React.FC<{ x: number; y: number; w: number; c?: string; f?: string; s?: number; children: React.ReactNode }> = ({ x, y, w, c = C.ink, f = "#fff", s = 60, children }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-w / 2} y={-s * 0.72} width={w} height={s * 1.44} rx={16} fill={c} /><T s={s} textAnchor="middle" y={s * 0.35} fill={f}>{children}</T></g>
);
const Stars: React.FC<{ n?: number; yMax?: number }> = ({ n = 90, yMax = 1920 }) => <g fill="#fff">{Array.from({ length: n }, (_, i) => (
  <circle key={i} cx={random("sx" + i) * 1080} cy={random("sy" + i) * yMax} r={1.5 + random("sr" + i) * 2.5} opacity={0.25 + random("so" + i) * 0.5} />))}</g>;
const Sat: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-120} y={-5} width={240} height={10} fill={C.mist} />
    {[-1, 1].map((d) => <g key={d}><rect x={d > 0 ? 44 : -124} y={-30} width={80} height={60} rx={4} fill="#3E86C8" />
      {[1, 2, 3].map((i) => <line key={i} x1={(d > 0 ? 44 : -124) + i * 20} x2={(d > 0 ? 44 : -124) + i * 20} y1={-30} y2={30} stroke={C.ink} strokeWidth={3} />)}<line x1={d > 0 ? 44 : -124} x2={d > 0 ? 124 : -44} y1={0} y2={0} stroke={C.ink} strokeWidth={3} /></g>)}
    <rect x={-32} y={-38} width={64} height={76} rx={8} fill="#F2F5F3" /><rect x={-32} y={14} width={64} height={12} fill={C.sign} />
    <path d="M-18 38 H18 L8 60 H-8 Z" fill={C.mist} />
  </g>
);

/* ---------- scenes ---------- */
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const p = k(t, 0.25, 3.3, 0, 1, Easing.out(Easing.quad)), z = 1.15 + 0.05 * t;
  const X = 540, Y = 860, dx = 270 * p, dy = 300 * p;
  return <Svg bg={C.land}><MapAt x={X} y={Y} s={z} />
    {p > 0 && <><line x1={X} y1={Y} x2={X + dx} y2={Y + dy} stroke={C.red} strokeWidth={14} strokeDasharray="30 20" />
      <circle cx={X} cy={Y} r={46} fill="#fff" stroke={C.red} strokeWidth={12} /></>}
    <Dot x={X + dx} y={Y + dy} t={t} halo={1 + p * 0.5} />
    {p > 0.02 && <g opacity={k(t, 0.45, 0.65)}><Tag x={X - 190} y={Y - 100} w={340}>You are here</Tag></g>}
    {p > 0 && <g opacity={k(t, 1.5, 1.7)}><Tag x={X + dx - 60} y={Y + dy + 112} w={400} c={C.red}>Your phone says</Tag></g>}
    <Sign a="YOUR MAP," b="MINUS EINSTEIN" y={400} /></Svg>;
};

const Orbit: React.FC<{ t: number }> = ({ t }) => {
  const cx = 540, cy = 2350, R = 1900; const ph = { x: 540, y: 1105 };
  const sats = [-0.215, -0.075, 0.075, 0.215].map((a) => { const th = a + (t - 6.5) * 0.008; return { x: cx + R * Math.sin(th), y: cy - R * Math.cos(th), r: th * 57.3 }; });
  const dim = k(t, 7.2, 7.9);
  return <Svg bg={C.ink}><Stars yMax={1150} />
    <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="6 16" />
    <circle cx={cx} cy={cy} r={1185} fill="#2A6C92" opacity={0.45} /><circle cx={cx} cy={cy} r={1150} fill="#3C8DB8" />
    <clipPath id="e"><circle cx={cx} cy={cy} r={1150} /></clipPath>
    <g clipPath="url(#e)" fill={C.park}><path d="M300 1180 C420 1150 700 1160 760 1215 C830 1290 700 1330 640 1390 C560 1470 600 1560 500 1580 C380 1600 400 1440 300 1400 C180 1350 160 1230 300 1180Z" /><path d="M900 1330 C1000 1290 1100 1340 1100 1480 V1700 C980 1690 930 1600 950 1520 C960 1440 840 1400 900 1330Z" /><path d="M-20 1500 C100 1480 200 1560 180 1660 C150 1760 60 1740 -20 1800Z" /></g>
    {sats.map((s, i) => { const a = 5.3 + i * 0.16, g = k(t, a, a + 0.7, 0, 1, Easing.linear); const ex = ph.x, ey = ph.y - 60;
      return <g key={i}><line x1={s.x} y1={s.y + 60} x2={s.x + (ex - s.x) * g} y2={s.y + 60 + (ey - s.y - 60) * g} stroke={C.sign} strokeWidth={6} opacity={0.55 * (1 - dim * 0.65)} />
        {[0, 1, 2].map((n) => { const q = ((t - a) / 0.9 - n / 3); const f = q > 0 ? q % 1 : 0; return q > 0 && <circle key={n} cx={s.x + (ex - s.x) * f} cy={s.y + 60 + (ey - s.y - 60) * f} r={11} fill={C.sign} opacity={1 - dim * 0.4} />; })}
        <Sat x={s.x} y={s.y} r={s.r} s={0.92} /></g>; })}
    <g transform={`translate(${ph.x} ${ph.y})`}><rect x={-52} y={-95} width={104} height={190} rx={18} fill="#0B161D" stroke="#fff" strokeWidth={7} /><rect x={-40} y={-78} width={80} height={156} rx={6} fill={C.land} /><path d="M-40 20 L40 -30 M-10 -78 V78" stroke="#fff" strokeWidth={12} /><circle r={14} cx={-10} cy={2} fill={C.blue} stroke="#fff" strokeWidth={5} /></g>
    <g opacity={dim}><line x1={540} x2={540} y1={985} y2={985 - 495 * dim} stroke="#fff" strokeWidth={7} /><line x1={505} x2={575} y1={985} y2={985} stroke="#fff" strokeWidth={7} /><line x1={505} x2={575} y1={985 - 495 * dim} y2={985 - 495 * dim} stroke="#fff" strokeWidth={7} />
      <Tag x={540} y={740} w={420} s={100} c={C.sign} f={C.ink}>20,200 km</Tag></g>
    <T s={88} w={800} textAnchor="middle" x={540} y={265} fill="#fff">4 satellites, 1 phone</T></Svg>;
};

const Clock: React.FC<{ y: number; a: number; dark?: boolean }> = ({ y, a, dark }) => {
  const f = dark ? C.ink2 : "#fff", l = dark ? "#fff" : C.ink;
  return <g transform={`translate(540 ${y})`}><circle r={222} fill={f} stroke={dark ? C.sign : C.ink} strokeWidth={14} />
    {Array.from({ length: 60 }, (_, i) => <line key={i} y1={-198} y2={i % 5 ? -184 : -162} stroke={l} strokeWidth={i % 5 ? 4 : 10} transform={`rotate(${i * 6})`} opacity={i % 5 ? 0.5 : 1} />)}
    <line y1={20} y2={-105} stroke={l} strokeWidth={18} strokeLinecap="round" transform={`rotate(${305 + a / 12})`} /><line y1={30} y2={-160} stroke={l} strokeWidth={12} strokeLinecap="round" transform={`rotate(${a})`} />
    <circle r={16} fill={dark ? C.sign : C.red} /></g>;
};
const Clocks: React.FC<{ t: number }> = ({ t }) => {
  const g = (t - 9) * 70, f = g + k(t, 9.9, 12.2, 0, 75, Easing.linear);
  return <Svg bg={C.land}><rect width={1080} height={745} fill={C.ink} /><Stars n={60} yMax={745} />
    <T s={84} w={800} textAnchor="middle" x={540} y={225} fill={C.sign}>IN ORBIT</T><Clock y={490} a={f} dark />
    <path d={`M540 490 L${540 + 222 * Math.sin(g / 57.3)} ${490 - 222 * Math.cos(g / 57.3)} A222 222 0 0 1 ${540 + 222 * Math.sin(f / 57.3)} ${490 - 222 * Math.cos(f / 57.3)} Z`} fill={C.sign} opacity={0.3} />
    <T s={84} w={800} textAnchor="middle" x={540} y={835} fill={C.ink}>ON THE GROUND</T><Clock y={1085} a={g} /></Svg>;
};

const Ledger: React.FC<{ t: number }> = ({ t }) => {
  const u = 15.4, z = 1000, Y = (v: number) => z - v * u;
  const a = k(t, 14.2, 14.8) * -7, b = k(t, 17.5, 18.3) * 45, on2 = k(t, 16.2, 16.5), end = k(t, 18.25, 18.5);
  return <Svg bg={C.ink}>
    <T s={74} w={700} x={90} y={215} fill={C.mist}>Satellite clock, per day</T>
    {[-10, 0, 10, 20, 30, 40].map((v) => <g key={v}><line x1={190} x2={990} y1={Y(v)} y2={Y(v)} stroke={v ? C.ink2 : "#fff"} strokeWidth={v ? 4 : 8} /><T s={50} w={600} x={165} y={Y(v) + 17} textAnchor="end" fill={v ? C.mist : "#fff"}>{v > 0 ? "+" + v : v < 0 ? "−10" : "0"}</T></g>)}
    <rect x={260} y={z} width={250} height={-a * u} fill={C.red} />
    <g opacity={k(t, 12.6, 12.9)}><T s={96} w={800} x={385} y={z - 40} textAnchor="middle" fill="#fff">SPEED</T></g>
    <g opacity={k(t, 14.4, 14.7)}><T s={104} w={800} x={385} y={Y(-7) + 90} textAnchor="middle" fill={C.red} stroke={C.ink} strokeWidth={14} paintOrder="stroke">−7 µs</T></g>
    <line x1={510} x2={620} y1={Y(-7)} y2={Y(-7)} stroke="#fff" strokeWidth={6} strokeDasharray="14 10" opacity={on2} />
    <rect x={620} y={Y(-7 + b)} width={250} height={b * u} fill={C.sign} />
    <g opacity={k(t, 17.7, 18)}><T s={82} w={800} x={745} y={Y(13)} textAnchor="middle" fill={C.ink}>+45 µs</T></g>
    <g opacity={k(t, 16.55, 16.85)}><T s={84} w={800} x={745} y={Y(-7) + 88} textAnchor="middle" fill="#fff" stroke={C.ink} strokeWidth={14} paintOrder="stroke">GRAVITY</T></g>
    <g opacity={end}><line x1={190} x2={990} y1={Y(38)} y2={Y(38)} stroke="#fff" strokeWidth={8} /><Tag x={400} y={Y(38)} w={300} s={96} c="#fff" f={C.ink}>+38 µs</Tag></g>
  </Svg>;
};

const Days: React.FC<{ t: number }> = ({ t }) => (
  <Svg bg={C.ink}>
    <T s={330} w={800} textAnchor="middle" x={540} y={440} fill={C.sign} style={{ fontVariantNumeric: "tabular-nums" }}>{`+${Math.round(k(t, 19.0, 20.7, 0, 38, out))} µs`}</T>
    <T s={66} w={600} textAnchor="middle" x={540} y={610} fill="#fff">µs = a millionth of a second</T>
    {[1, 2, 3, 4, 5, 6, 7].map((d, i) => { const g = k(t, 19.3 + i * 0.24, 19.7 + i * 0.24, 0, 1, out), H = d * 62 * g, x = 78 + i * 134;
      return <g key={d}><rect x={x} y={1190 - H} width={118} height={H} fill={i ? C.line : C.sign} /><T s={56} textAnchor="middle" x={x + 59} y={1190 - H - 16} fill="#fff" opacity={g}>{d * 38}</T><T s={50} w={600} textAnchor="middle" x={x + 59} y={1248} fill={C.mist}>{d === 1 ? "Day 1" : d}</T></g>; })}
    <line x1={60} x2={1020} y1={1192} y2={1192} stroke="#fff" strokeWidth={6} />
  </Svg>
);

const Beam: React.FC<{ t: number }> = ({ t }) => {
  const a = { x: 270, y: 1060 }, b = { x: 800, y: 420 }, p = k(t, 25.08, 25.95, 0, 1, Easing.inOut(Easing.quad)); const x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p;
  const R = Math.hypot(b.x - a.x, b.y - a.y), small = 1 - k(t, 24.8, 25.05), l = k(t, 25.85, 26.15, 0, 1, out);
  return <Svg bg={C.land}><MapAt x={a.x} y={a.y} s={0.36} /><rect width={1080} height={1920} fill={C.land} opacity={0.28} />
    <circle cx={a.x} cy={a.y} r={R * p} fill={C.red} opacity={0.1} /><circle cx={a.x} cy={a.y} r={R * p} fill="none" stroke={C.red} strokeWidth={7} strokeDasharray="22 16" />
    {p > 0 && <><line x1={a.x} y1={a.y} x2={x} y2={y} stroke={C.ink} strokeWidth={26} strokeLinecap="round" /><line x1={a.x} y1={a.y} x2={x} y2={y} stroke={C.sign} strokeWidth={14} strokeLinecap="round" /><circle cx={x} cy={y} r={30} fill={C.sign} stroke={C.ink} strokeWidth={8} /></>}
    <Dot x={a.x} y={a.y} t={t} s={0.72} halo={0.8} />
    <g opacity={small * k(t, 22.8, 23.05)}><Tag x={a.x + 235} y={a.y - 10} w={290} s={62}>38 µs off</Tag></g>
    <g opacity={Math.min(1, l * 2)} transform={`translate(540 740) scale(${0.8 + 0.2 * l})`}><rect x={-320} y={-115} width={640} height={230} rx={28} fill={C.red} /><T s={210} w={800} textAnchor="middle" y={72} fill="#fff">11.4 km</T></g>
    <g opacity={k(t, 26.2, 26.5)}><Tag x={540} y={915} w={560} s={68}>off after one day</Tag></g>
  </Svg>;
};

const Launch: React.FC<{ t: number }> = ({ t }) => {
  const q = Math.max(0, t - 30.7), up = 1500 * q * q + 60 * q, n = k(t, 28.6, 29.8, 0, 1, Easing.linear);
  const tgt = "10.22999999543", from = "10.23000000000"; const txt = from.split("").map((c, i) => i < 3 ? c : n >= (i - 2) / 12 ? tgt[i] : (n > 0 && c !== ".") ? String(Math.floor(random("d" + i + Math.floor(t * 20)) * 10)) : c).join("");
  const fl = 0.85 + 0.15 * Math.sin(t * 55);
  return <Svg bg="#F6C08A"><rect y={0} width={1080} height={700} fill="#F3B078" /><circle cx={820} cy={1010} r={150} fill="#FDE3B5" />
    <path d="M0 1120 C200 1060 380 1110 560 1085 C760 1055 920 1110 1080 1070 V1920 H0Z" fill="#5E7F78" /><rect y={1215} width={1080} height={705} fill={C.ink2} />
    <g stroke={C.ink} strokeWidth={12} fill="none"><path d="M690 1215 V690 M770 1215 V690 M690 690 H770" />{[0, 1, 2, 3, 4].map((i) => <path key={i} strokeWidth={8} d={`M690 ${1215 - i * 105} L770 ${1110 - i * 105} M690 ${1110 - i * 105} H770`} />)}<path d="M690 800 H610" opacity={q > 0 ? 0 : 1} /></g>
    <g transform={`translate(540 ${1215 - up})`}>
      {q > 0 && <g transform={`scale(1 ${fl})`}><path d="M-48 0 Q0 330 48 0Z" fill={C.red} /><path d="M-28 0 Q0 210 28 0Z" fill={C.sign} /></g>}
      <path d="M-70 -20 L-110 10 V-70 L-70 -130Z M70 -20 L110 10 V-70 L70 -130Z" fill={C.red} /><rect x={-70} y={-400} width={140} height={400} fill="#fff" /><rect x={-70} y={-230} width={140} height={34} fill={C.ink} />
      <path d="M-70 -400 C-70 -520 -20 -580 0 -600 C20 -580 70 -520 70 -400Z" fill={C.ink2} /><circle cy={-430} r={38} fill="#fff" stroke={C.sign} strokeWidth={8} /><path d="M0 -430 V-456 M0 -430 L16 -420" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
    </g>
    {q > 0 && Array.from({ length: 22 }, (_, i) => { const s = i % 2 ? 1 : -1, sp = 0.4 + random("p" + i); const g = 1 - Math.exp(-q * 3.2); return <circle key={i} cx={540 + s * g * sp * 420} cy={1225 - random("q" + i) * 70 * g} r={(40 + random("r" + i) * 70) * g} fill={i % 3 ? "#FFF4E2" : "#F9DDBB"} />; })}
    <rect x={70} y={185} width={940} height={360} rx={32} fill={C.ink} /><T s={70} w={600} x={540} y={275} textAnchor="middle" fill={C.mist}>Clock set before launch</T>
    <T s={124} w={800} x={540} y={415} textAnchor="middle" fill={C.sign} style={{ fontVariantNumeric: "tabular-nums" }}>{txt}</T><T s={62} w={600} x={540} y={500} textAnchor="middle" fill="#fff">MHz, not 10.23</T>
  </Svg>;
};

const Home: React.FC<{ t: number }> = ({ t }) => {
  const p = 1 - k(t, 31.95, 32.75), X = 540, Y = 860;
  return <Svg bg={C.land}><MapAt x={X} y={Y} s={1.15} />
    {p > 0 && <line x1={X} y1={Y} x2={X + 270 * p} y2={Y + 300 * p} stroke={C.blue} strokeWidth={14} strokeDasharray="30 20" opacity={0.7} />}
    <Dot x={X + 270 * p} y={Y + 300 * p} t={t - 35.4 + 5} halo={1 + 0.5 * p} />
    <Sign a="YOUR MAP," b="PLUS EINSTEIN" y={400} /></Svg>;
};

const S: { c: React.FC<{ t: number }>; a: number; d: number }[] = [
  { c: Hook, a: 0, d: 0 }, { c: Orbit, a: 3.9, d: -1 }, { c: Clocks, a: 9.17, d: -1 }, { c: Ledger, a: 11.95, d: -1 }, { c: Days, a: 18.95, d: -1 }, { c: Beam, a: 22.58, d: 1 }, { c: Launch, a: 27.35, d: 1 }, { c: Home, a: 31.68, d: 1 }];
const TR = 0.36;

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPS.find((x) => t >= x.s && t < x.e); if (!c) return null;
  return <div style={{ position: "absolute", top: 1330, width: 1080, display: "flex", justifyContent: "center" }}>
    <div style={{ background: C.ink, border: `6px solid ${C.white}`, borderRadius: 24, padding: "8px 36px 16px", fontFamily: "BC", fontWeight: 800, fontSize: 100, lineHeight: 1.1, whiteSpace: "nowrap", display: "flex", gap: 24 }}>
      {c.words.map((w, i) => { const n = c.words[i + 1]; const on = t >= w.s - 0.03 && (!n || t < n.s - 0.03); return <span key={i} style={{ color: on ? C.sign : "#fff" }}>{w.w}</span>; })}
    </div></div>;
};

export const Scene: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
    <Audio src={staticFile("mix.mp3")} />
    {S.map(({ c: X, a, d }, i) => {
      const nx = S[i + 1]; if (t < a - TR / 2 && i) return null; if (nx && t > nx.a + TR / 2) return null;
      const inn = i ? k(t, a - TR / 2, a + TR / 2) : 1, o = nx ? k(t, nx.a - TR / 2, nx.a + TR / 2) : 0;
      return <div key={i} style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - inn) * d * 1920 - o * (nx ? nx.d : 0) * 1920}px)` }}><X t={t} /></div>;
    })}
    <Captions t={t} />
  </AbsoluteFill>;
};
