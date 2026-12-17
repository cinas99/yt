import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { FONT } from "./fonts";
import { CAPS } from "./captions";
const C = { bg: "#F6DF94", bg2: "#F1D071", ink: "#2A241B", tile: "#FFFDF6", edge: "#D9BE6C", A: "#F08A5D", B: "#6DB58A", K: "#6FA8DC", D: "#C58BC9" };
const io = Easing.inOut(Easing.cubic), out = Easing.out(Easing.cubic), back = Easing.out(Easing.back(1.6));
const k = (t: number, a: number, b: number, x = 0, y = 1, e: (n: number) => number = io) => interpolate(t, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const T = ({ s, w = 900, ...r }: React.SVGProps<SVGTextElement> & { s: number; w?: number }) => <text fontFamily={FONT} fontSize={s} fontWeight={w} {...r} />;
const Tile: React.FC<{ x: number; y: number; w: number; h: number; s: number; children: React.ReactNode; c?: string; f?: string; r?: number; z?: number }> = ({ x, y, w, h, s, children, c = C.tile, f = C.ink, r = 0, z = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${z})`}><rect x={-w / 2} y={-h / 2 + h * 0.06} width={w} height={h} rx={h * 0.16} fill={c === C.tile ? C.edge : C.ink} opacity={c === C.tile ? 1 : 0.25} /><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.16} fill={c} /><T s={s} textAnchor="middle" y={s * 0.36} fill={f}>{children}</T></g>);
const Castle = () => <g fill={C.ink}><path d="M-95 80 V-30 H-115 V-85 H-95 V-65 H-78 V-85 H-58 V-65 H-40 V-85 H-20 V-30 H-30 V-10 H30 V-30 H20 V-85 H40 V-65 H58 V-85 H78 V-65 H95 V-85 H115 V-30 H95 V80 H26 V40 a26 26 0 0 0 -52 0 V80Z" /></g>;
const Jacket = () => <g><path d="M-45 -90 L-105 -60 L-130 60 L-88 70 L-78 10 V90 H78 V10 L88 70 L130 60 L105 -60 L45 -90 Q0 -55 -45 -90Z" fill={C.ink} /><line y1={-68} y2={90} stroke={C.tile} strokeWidth={8} strokeDasharray="8 7" /><path d="M-60 40 h34 M26 40 h34" stroke={C.tile} strokeWidth={8} strokeLinecap="round" /></g>;
const Teeth: React.FC<{ o: number }> = ({ o }) => <g fill={C.ink}>{[0, 1, 2, 3, 4, 5].map((i) => { const y = -90 + i * 30, g = Math.max(0, o * 70 - i * 12); return <g key={i}><rect x={-34 - g} y={y} width={40} height={17} rx={5} /><rect x={-6 + g} y={y + 15} width={40} height={17} rx={5} /><rect x={-60 - g} y={y - 2} width={26} height={34} /><rect x={34 + g} y={y - 2} width={26} height={34} /></g>; })}</g>;

/* 1: one word, three meanings */
const Three: React.FC<{ t: number }> = ({ t }) => {
  const P = [{ y: 640, c: C.K, n: "budowla", a: 2.55, i: <Castle /> }, { y: 880, c: C.A, n: "w kurtce", a: 3.85, i: <Jacket /> }, { y: 1120, c: C.B, n: "ma zęby", a: 5.4, i: <Teeth o={k(t, 6.1, 6.6)} /> }];
  const which = t < 2.45 ? -1 : t < 3.75 ? 0 : t < 5.3 ? 1 : t < 7.05 ? 2 : 3; const q = t - 7.05;
  const jump = t < 2.45 ? 0 : t - (which === 3 ? 7.05 : P[which].a - 0.1); const hop = Math.exp(-jump * 5) * Math.sin(jump * 16) * 12;
  return <g>
    <T s={92} x={540} y={215} textAnchor="middle" fill={C.ink}>{t < 7.05 ? "1 słowo. 3 grupy?" : "Dobra jest tylko 1"}</T>
    <Tile x={540} y={375} w={720 + 30 * Math.sin(t * 5)} h={210} s={165} c={C.ink} f={C.bg} r={hop * 0.45 + (which === 3 ? Math.sin(q * 9) * 3 : 0)}>ZAMEK</Tile>
    {P.map((p, i) => { const on = t >= p.a, g = k(t, 0.25 + i * 0.22, 0.6 + i * 0.22, 0, 1, back), l = on ? 1 : 0, cyc = which === 3 && Math.floor(q * 3) % 3 === i; return <g key={i} transform={`translate(540 ${p.y}) scale(${g * (which === i ? 1 + 0.05 * Math.exp(-jump * 4) : 1)})`}>
      <rect x={-470} y={-98} width={940} height={208} rx={36} fill={C.edge} /><rect x={-470} y={-108} width={940} height={208} rx={36} fill={which === 3 ? (cyc ? p.c : C.tile) : l ? p.c : C.tile} />
      {l ? <><g transform="translate(-310 -4) scale(.86)">{p.i}</g><T s={100} x={-130} y={34} fill={C.ink}>{p.n}</T>{which === 3 && <T s={130} x={400} y={42} textAnchor="middle" fill={C.ink}>?</T>}</> : <T s={130} y={42} textAnchor="middle" fill={C.edge}>?</T>}</g>; })}
  </g>;
};
/* 2: the board */
const W: [string, number][] = [["WIEŻA", 2], ["KAPTUR", 0], ["PIŁA", 3], ["PAŁAC", 1], ["REKIN", 3], ["ZAMEK", 0], ["GONIEC", 2], ["RATUSZ", 1], ["DWÓR", 1], ["SKOCZEK", 2], ["RĘKAW", 0], ["GRZEBIEŃ", 3], ["KIESZEŃ", 0], ["WIDELEC", 3], ["TWIERDZA", 1], ["HETMAN", 2]];
const GR = [{ n: "CZĘŚCI KURTKI", c: C.A }, { n: "BUDOWLE", c: C.K }, { n: "FIGURY SZACHOWE", c: C.D }, { n: "MAJĄ ZĘBY", c: C.B }];
const Board: React.FC<{ t: number }> = ({ t }) => {
  const at = [19.5, 20.75, 21.05, 21.35]; const order = [0, 1, 2, 3]; const solved = at.filter((a) => t >= a + 0.35).length;
  const cw = 238, ch = 205, gx = 10, x0 = 540 - 1.5 * (cw + gx), y0 = 440; const left = Math.max(0, 18.55 - t), cd = t > 15.55 && t < 18.5;
  const title = t < 11.2 ? "16 słów" : t < 12.4 ? "4 ukryte grupy" : t < 13.65 ? "4 szanse" : t < 18.45 ? "Twoja kolej!" : "Rozwiązanie";
  const pulse = (a: number) => 1 + 0.14 * Math.exp(-Math.max(0, t - a) * 6);
  return <g>
    <T s={104} x={cd ? 90 : 540} y={245} textAnchor={cd ? "start" : "middle"} fill={C.ink}>{title}</T>
    {cd && <g transform="translate(920 210)"><circle r={84} fill="none" stroke={C.edge} strokeWidth={20} /><circle r={84} fill="none" stroke={C.ink} strokeWidth={20} strokeDasharray={`${(left / 3) * 528} 528`} transform="rotate(-90)" /><T s={96} textAnchor="middle" y={34} fill={C.ink}>{Math.max(1, Math.ceil(left))}</T></g>}
    {W.map(([w, g], i) => { const c = i % 4, r = Math.floor(i / 4), a = 9.75 + i * 0.045, p = k(t, a, a + 0.3, 0, 1, back); const idx = W.filter((z, j) => z[1] === g && j < i).length, s0 = at[order.indexOf(g)], m = k(t, s0, s0 + 0.35); const tx = x0 + c * (cw + gx), ty = y0 + r * (ch + 14), gy = y0 + order.indexOf(g) * (ch + 14);
      if (t >= s0 + 0.35) return null; const z = w === "ZAMEK"; const sel = t > s0 - 0.75 && g === 0 && t > 18.75 + idx * 0.12; const mark = z && t > 13.65 && t < 18.75;
      return <Tile key={w} x={tx + (x0 + idx * (cw + gx) - tx) * m} y={ty + (gy - ty) * m} w={cw} h={ch} s={w.length > 7 ? 40 : w.length > 6 ? 44 : 48} z={p * (mark ? 1 + 0.03 * Math.sin(t * 8) : 1)} c={sel || mark ? C.ink : m > 0 ? GR[g].c : C.tile} f={sel || mark ? C.bg : C.ink}>{w}</Tile>; })}
    {GR.map((g, i) => { const s0 = at[i] + 0.33, p = k(t, s0, s0 + 0.2, 0, 1, out); if (!p) return null; const y = y0 + i * (ch + 14); return <g key={i} transform={`translate(540 ${y}) scale(${0.94 + 0.06 * p})`}><rect x={-490} y={-ch / 2} width={980} height={ch} rx={32} fill={g.c} /><T s={70} textAnchor="middle" y={-8} fill={C.ink}>{g.n}</T><T s={39} w={700} textAnchor="middle" y={56} fill={C.ink}>{W.filter((z) => z[1] === i).map((z) => z[0]).join(", ")}</T></g>; })}
    {t > 12.3 && t < 19.4 && <g transform={`translate(540 1262) scale(${k(t, 12.3, 12.5, 0, 1, back) * pulse(12.6)})`}><T s={46} w={700} x={-40} y={16} textAnchor="end" fill={C.ink}>Szanse</T>{[0, 1, 2, 3].map((i) => <circle key={i} cx={10 + i * 58} cy={0} r={21} fill={C.ink} />)}</g>}
    {solved === 4 && Array.from({ length: 46 }, (_, i) => { const q = t - 21.7; if (q < 0) return null; const vx = (random("v" + i) - 0.5) * 1300, vy = -1000 - random("u" + i) * 900; return <rect key={i} x={540 + vx * q} y={1560 + vy * q + 1500 * q * q} width={26} height={26} rx={6} fill={GR[i % 4].c} stroke={C.ink} strokeWidth={4} transform={`rotate(${q * 400 * (i % 2 ? 1 : -1)} ${553 + vx * q} ${1573 + vy * q + 1500 * q * q})`} />; })}
  </g>;
};
/* 3: midnight */
const Night: React.FC<{ t: number }> = ({ t }) => { const fl = k(t, 23.75, 24.05), f = t < 23.9; const d = f ? "23:59" : "00:00";
  return <g><rect width={1080} height={1920} fill={C.ink} />{Array.from({ length: 50 }, (_, i) => <rect key={i} x={random("n" + i) * 1070} y={random("m" + i) * 1900} width={7} height={7} rx={2} fill={C.bg} opacity={0.25 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />)}
    <T s={88} x={540} y={240} textAnchor="middle" fill={C.bg}>Codziennie nowa</T><g transform={`translate(540 520) scale(1 ${Math.max(0.04, Math.abs(1 - 2 * (fl > 0 && fl < 1 ? (fl < 0.5 ? fl : 1 - fl) : 0)))})`}>{d.split("").map((c, i) => c === ":" ? <T key={i} s={200} textAnchor="middle" y={62} fill={C.bg}>:</T> : <g key={i} transform={`translate(${[-360, -155, 0, 155, 360][i]} 0)`}><rect x={-95} y={-145} width={190} height={290} rx={28} fill={C.bg} /><T s={230} textAnchor="middle" y={82} fill={C.ink}>{c}</T></g>)}<rect x={-460} y={-4} width={920} height={8} fill={C.ink} opacity={0.35} /></g>
    {[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => { const a = 24.0 + (r + c) * 0.06, p = k(t, a, a + 0.3, 0, 1, back); return <rect key={r + "-" + c} x={540 + (c - 1.5) * 118 - 50 * p} y={835 + r * 92 - 38 * p} width={100 * p} height={76 * p} rx={14 * p} fill={[C.A, C.K, C.D, C.B][(r * 3 + c * 5) % 4]} />; }))}
    <g transform={`translate(540 1235) scale(${k(t, 24.55, 24.85, 0, 1, back)})`}><rect x={-230} y={-62} width={460} height={118} rx={59} fill={C.bg} /><T s={76} textAnchor="middle" y={24} fill={C.ink}>Za darmo</T></g></g>; };
/* 4: call to action */
const Cta: React.FC<{ t: number }> = ({ t }) => { const u = k(t, 26.2, 26.6, 0, 1, back), tap = t > 28.2 ? Math.exp(-(t - 28.2) * 7) : 0; return <g>
  {"CZWÓRKI".split("").map((c, i) => { const a = 25.65 + i * 0.05, p = k(t, a, a + 0.3, 0, 1, back); return <Tile key={i} x={540 + (i - 3) * 140} y={370 + Math.sin(t * 3 + i) * 6} w={128} h={170} s={112} z={p} c={[C.A, C.K, C.D, C.B][i % 4]}>{c}</Tile>; })}
  <T s={62} w={700} x={540} y={560} textAnchor="middle" fill={C.ink}>16 słów, 4 ukryte grupy</T>
  <g transform={`translate(540 800) scale(${u * (1 - tap * 0.06)})`}><rect x={-480} y={-140} width={960} height={300} rx={56} fill={C.edge} /><rect x={-480} y={-155} width={960} height={300} rx={56} fill={C.ink} /><T s={158} textAnchor="middle" y={50} fill={C.bg}>czworki.pl</T></g>
  <T s={54} w={700} x={540} y={1035} textAnchor="middle" fill={C.ink} opacity={k(t, 26.9, 27.2)}>W adresie zwykłe „o”</T>
  <g transform={`translate(540 1180) scale(${k(t, 27.2, 27.5, 0, 1, back) * (1 + 0.025 * Math.sin(t * 8))})`}><T s={64} textAnchor="middle" fill={C.ink}>Ile szans Ci zostanie?</T></g></g>; };
const S: [React.FC<{ t: number }>, number][] = [[Three, 0], [Board, 9.65], [Night, 21.97 + 0.03], [Cta, 25.55]];
const Caps: React.FC<{ t: number }> = ({ t }) => { const c = CAPS.find((x) => t >= x.s && t < x.e); if (!c || t > 26.9) return null; return <div style={{ position: "absolute", top: 1345, width: 1080, display: "flex", justifyContent: "center" }}><div style={{ background: C.tile, border: `7px solid ${C.ink}`, borderRadius: 26, padding: "8px 36px 12px", fontFamily: FONT, fontWeight: 900, fontSize: 80, lineHeight: 1.15, whiteSpace: "nowrap", color: C.ink }}>{c.words.map((w) => w.w).join(" ")}</div></div>; };
export const Scene: React.FC = () => { const t = useCurrentFrame() / 30, TR = 0.28;
  return <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}><Audio src={staticFile("mix.mp3")} />
    {S.map(([X, a], i) => { const nx = S[i + 1]; if ((i && t < a) || (nx && t > nx[1] + TR)) return null; const p = i ? k(t, a, a + TR, 0, 1, out) : 1; return <div key={i} style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - p) * 1080}px)`, background: C.bg }}><svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <g fill={C.bg2} opacity={0.55}>{Array.from({ length: 7 }, (_, r) => Array.from({ length: 5 }, (_, c) => <rect key={r + "-" + c} x={c * 260 - 90 + (r % 2) * 60} y={((r * 320 - t * 22) % 2240 + 2240) % 2240 - 260} width={180} height={180} rx={34} />))}</g><X t={t} /></svg></div>; })}
    <Caps t={t} /></AbsoluteFill>; };
