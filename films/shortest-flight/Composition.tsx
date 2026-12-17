import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing, random } from "remotion";
import { FONT } from "./fonts";
import { CAPS } from "./captions";
const C = { sky: "#CDE7E8", sky2: "#E9F3EC", sea: "#1F7480", sea2: "#2E8C96", sea3: "#175B66", hill: "#7C9B59", hill2: "#5C7C48", heath: "#A87C9C", sand: "#EBDCA9", gorse: "#F3C13A", ink: "#14323A", cream: "#FFF8E8", org: "#E4572E", grey: "#8FA3A3", tar: "#4B5A5E" };
const io = Easing.inOut(Easing.cubic), out = Easing.out(Easing.cubic), lin = Easing.linear;
const k = (t: number, a: number, b: number, x = 0, y = 1, e: (n: number) => number = io) => interpolate(t, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const T = ({ s, w = 700, ...r }: React.SVGProps<SVGTextElement> & { s: number; w?: number }) => <text fontFamily={FONT} fontSize={s} fontWeight={w} {...r} />;
const Svg: React.FC<{ bg: string; children: React.ReactNode }> = ({ bg, children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ background: bg, display: "block" }}>{children}</svg>;
const LAND = 53;

const Plane: React.FC<{ x: number; y: number; r?: number; s?: number; t: number; gear?: boolean }> = ({ x, y, r = 0, s = 1, t }) => {
  const sp = Math.abs(Math.sin(t * 47)) * 0.8 + 0.2;
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-250 -70 L-300 -190 H-235 L-165 -78Z" fill={C.org} />
    <path d="M-285 -60 C-180 -96 60 -110 170 -98 C235 -90 275 -62 285 -34 C280 -8 240 10 180 14 H-60 C-150 10 -240 -20 -290 -44Z" fill={C.cream} />
    <path d="M-287 -50 C-150 -40 120 -40 284 -30 C283 -20 276 -12 266 -6 C120 -14 -120 -14 -255 -28Z" fill={C.org} />
    <path d="M178 -92 C225 -84 256 -64 266 -46 H190Z" fill={C.ink} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-120 + i * 70} y={-86} width={46} height={32} rx={9} fill={C.ink} />)}
    <rect x={-300} y={-84} width={110} height={14} rx={7} fill={C.ink} />
    <path d="M-70 14 V52 M90 14 V52 M200 8 V50" stroke={C.ink} strokeWidth={12} /><circle cx={-70} cy={58} r={24} fill={C.ink} /><circle cx={90} cy={58} r={0} /><circle cx={200} cy={58} r={20} fill={C.ink} /><circle cx={-70} cy={58} r={9} fill={C.grey} /><circle cx={200} cy={58} r={8} fill={C.grey} />
    <path d="M90 14 V52" stroke={C.cream} strokeWidth={0} />
    <rect x={-100} y={-128} width={250} height={26} rx={13} fill={C.ink} />
    <rect x={20} y={-124} width={150} height={46} rx={22} fill={C.org} /><rect x={166} y={-108} width={22} height={14} fill={C.ink} />
    <ellipse cx={190} cy={-101} rx={7} ry={78 * sp} fill={C.ink} opacity={0.65} /><ellipse cx={190} cy={-101} rx={14} ry={82} fill={C.ink} opacity={0.14} />
  </g>;
};
const Top: React.FC<{ x: number; y: number; r: number; s: number; c?: string }> = ({ x, y, r, s, c = C.org }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={c}><rect x={-9} y={-50} width={18} height={100} rx={9} /><rect x={-60} y={-22} width={120} height={20} rx={6} /><rect x={-24} y={36} width={48} height={12} rx={5} /></g>;
const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff"><rect x={-150} y={-20} width={300} height={60} rx={30} /><circle cx={-50} cy={-20} r={60} /><circle cx={40} cy={-35} r={75} /></g>;

const V = 430, SEA = 1185;
const World: React.FC<{ t: number; school?: boolean }> = ({ t }) => {
  const d = t <= LAND ? t * V : LAND * V + V * (1 - Math.exp(-(t - LAND) * 0.8)) / 0.8;
  const A = 2550, B0 = LAND * V - 900;
  const up = k(t, 0.15, 7, 0, 1, Easing.inOut(Easing.sin)), dn = k(t, 46, LAND, 0, 1, Easing.inOut(Easing.sin));
  const alt = 270 * up * (1 - dn), G = 1150, py = G - 78 - alt + Math.sin(t * 2.3) * 7 * up * (1 - dn);
  const rot = -9 * Math.sin(Math.PI * k(t, 0, 6.5, 0, 1, lin)) + 5 * Math.sin(Math.PI * k(t, 46.5, 52.4, 0, 1, lin)) - 5 * Math.sin(Math.PI * k(t, 52, 53.5, 0, 1, lin));
  const isl = (x0: number, x1: number, key: string) => <g key={key}>
    <path d={`M${x0 - 90} 1330 L${x0} ${G + 4} H${x1} L${x1 + 110} 1330Z`} fill={C.hill} /><path d={`M${x0 - 120} 1360 L${x0 - 60} 1262 H${x1 + 80} L${x1 + 140} 1360Z`} fill={C.sand} />
    <rect x={x0 + 160} y={G - 4} width={x1 - x0 - 330} height={30} rx={6} fill={C.tar} />{Array.from({ length: Math.floor((x1 - x0 - 400) / 150) }, (_, i) => <rect key={i} x={x0 + 210 + i * 150} y={G + 8} width={70} height={6} fill={C.cream} />)}
    {Array.from({ length: Math.floor((x1 - x0) / 210) }, (_, i) => <circle key={"g" + i} cx={x0 + 60 + i * 210 + random(key + i) * 90} cy={G + 66 + random(key + "y" + i) * 40} r={12 + random(key + "r" + i) * 16} fill={i % 3 ? C.gorse : C.heath} />)}</g>;
  const house = (x: number, c: string) => <g key={x} transform={`translate(${x} ${G})`}><rect x={-60} y={-70} width={120} height={72} fill={C.cream} /><path d="M-74 -68 L0 -120 L74 -68Z" fill={c} /><rect x={-14} y={-38} width={28} height={40} fill={C.ink} /></g>;
  const hills = (f: number, y: number, c: string, n: string, amp: number) => { const o = d * f; const pts: string[] = []; for (let x = -60; x <= 1140; x += 30) { const u = (x + o) / 230; pts.push(`${x} ${y - amp * (0.55 + 0.45 * Math.sin(u + (n === "a" ? 0 : 2)) * Math.cos(u * 0.43))}`); } return <path d={`M-60 1300 L${pts.join(" L")} L1140 1300Z`} fill={c} />; };
  return <Svg bg={C.sky}><rect y={780} width={1080} height={420} fill={C.sky2} /><circle cx={850} cy={720} r={105} fill={C.gorse} />
    {[0, 1, 2, 3, 4].map((i) => { const sp = 0.12 + i * 0.03, W = 1700; return <Cloud key={i} x={((i * 430 + 200 - d * sp) % W + W) % W - 250} y={500 + (i * 137) % 330} s={0.6 + (i % 3) * 0.2} />; })}
    {hills(0.1, 1170, "#A9C3B4", "a", 150)}{hills(0.2, 1190, "#8FAF97", "b", 90)}
    <rect y={SEA} width={1080} height={740} fill={C.sea} />
    {[0, 1, 2, 3, 4, 5].map((j) => <g key={j} stroke={j % 2 ? C.sea2 : C.sea3} strokeWidth={10} strokeLinecap="round">{[0, 1, 2, 3, 4].map((i) => { const W = 1500, x = ((i * 300 + j * 130 - d * (0.45 + j * 0.12)) % W + W) % W - 220; return <line key={i} x1={x} x2={x + 120 + j * 18} y1={1230 + j * 105} y2={1230 + j * 105} />; })}</g>)}
    <g transform={`translate(${480 - d} 0)`}>{isl(-1400, A, "A")}{house(-250, C.org)}{house(520, C.sea3)}{house(760, C.org)}{house(1700, C.sea3)}
      {isl(B0, B0 + 4200, "B")}{house(B0 + 420, C.sea3)}{house(B0 + 1500, C.org)}{house(B0 + 1720, C.sea3)}{house(B0 + 1980, C.org)}</g>
    <ellipse cx={460} cy={G + 10} rx={200 * (1 - alt / 900)} ry={10} fill={C.ink} opacity={0.22 * (1 - alt / 330)} />
    {t > LAND && [0, 1, 2, 3].map((i) => { const q = t - LAND; return <circle key={i} cx={410 - q * (200 + i * 90)} cy={G - 10 - q * 30 * i} r={(16 + i * 8) * Math.min(1, q * 5)} fill={C.cream} opacity={Math.max(0, 0.9 - q * 1.1)} />; })}
    <Plane x={460} y={py} r={rot} t={t} s={0.98} /></Svg>;
};

const Tag: React.FC<{ x: number; y: number; w: number; s?: number; c?: string; f?: string; o?: number; children: React.ReactNode }> = ({ x, y, w, s = 80, c = C.ink, f = C.cream, o = 1, children }) => <g opacity={o} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * o})`}><rect x={-w / 2} y={-s * 0.75} width={w} height={s * 1.5} rx={s * 0.75} fill={c} /><T s={s} textAnchor="middle" y={s * 0.35} fill={f}>{children}</T></g>;

const MapS: React.FC<{ t: number }> = ({ t }) => { const p = k(t, 7.2, 13.4, 0, 1, Easing.inOut(Easing.sin)); const a = [400, 850], b = [760, 560];
  return <Svg bg={C.sea}>{Array.from({ length: 26 }, (_, i) => { const x = random("wx" + i) * 1000, y = 340 + random("wy" + i) * 1550; return <path key={i} d={`M${x} ${y} q18 -16 36 0 q18 16 36 0`} stroke={C.sea2} strokeWidth={8} fill="none" strokeLinecap="round" transform={`translate(${Math.sin(t + i) * 10} 0)`} />; })}
    <path d="M330 790 C390 740 480 780 470 850 C465 910 520 930 560 990 C620 1080 590 1190 500 1230 C420 1260 400 1180 330 1170 C230 1150 120 1180 110 1090 C100 1010 220 1020 250 950 C270 890 280 830 330 790Z" fill={C.hill} stroke={C.sand} strokeWidth={22} />
    <path d="M760 440 C820 420 870 470 850 540 C840 600 870 660 840 730 C810 800 740 790 730 720 C722 660 690 620 700 550 C705 500 715 455 760 440Z" fill={C.hill} stroke={C.sand} strokeWidth={22} />
    <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={C.cream} strokeWidth={10} strokeDasharray="4 26" strokeLinecap="round" />
    <circle cx={a[0]} cy={a[1]} r={17} fill={C.org} stroke={C.cream} strokeWidth={7} /><circle cx={b[0]} cy={b[1]} r={17} fill={C.org} stroke={C.cream} strokeWidth={7} />
    <Top x={a[0] + (b[0] - a[0]) * p} y={a[1] + (b[1] - a[1]) * p} r={51} s={1.25} c={C.cream} />
    <T s={84} w={800} x={350} y={1105} textAnchor="middle" fill={C.cream} opacity={k(t, 8.65, 8.9)}>Westray</T><g opacity={k(t, 9.45, 9.7)}><T s={76} w={800} x={660} y={520} textAnchor="end" fill={C.cream}>Papa Westray</T></g>
    <Tag x={775} y={1000} w={530} s={130} c={C.gorse} f={C.ink} o={k(t, 12.15, 12.45, 0, 1, out)}>2.7 km</Tag><T s={38} w={500} x={1010} y={1290} textAnchor="end" fill={C.cream}>Orkney, Scotland. Not to scale.</T></Svg>; };

const Runway: React.FC<{ t: number }> = ({ t }) => { const h1 = 700 * k(t, 14.4, 15.1, 0, 1, out), h2 = 663 * k(t, 15.3, 16.3, 0, 1, out), y0 = 1160;
  return <Svg bg={C.hill}>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={random("a" + i) * 1080} cy={380 + random("b" + i) * 1540} r={8 + random("c" + i) * 14} fill={i % 4 ? C.hill2 : C.gorse} />)}
    <rect x={170} y={y0 - h1} width={300} height={h1} fill={C.sea} /><line x1={320} x2={320} y1={y0} y2={y0 - h1} stroke={C.cream} strokeWidth={10} strokeDasharray="4 26" strokeLinecap="round" /><Top x={320} y={y0 - h1 + 70} r={0} s={1.2} c={C.cream} />
    <rect x={610} y={y0 - h2} width={300} height={h2} fill={C.tar} />{Array.from({ length: 9 }, (_, i) => h2 > i * 74 + 60 && <rect key={i} x={752} y={y0 - 60 - i * 74} width={16} height={42} fill={C.cream} />)}
    {h2 > 600 && [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={640 + i * 42} y={y0 - 646} width={22} height={50} fill={C.cream} />)}
    <T s={54} w={800} x={320} y={1230} textAnchor="middle" fill={C.cream}>The flight</T><T s={54} w={800} x={760} y={1230} textAnchor="middle" fill={C.cream}>Edinburgh runway</T></Svg>; };

const Cabin: React.FC<{ t: number }> = ({ t }) => { const seats: [number, number][] = [[-70, 470]]; [[70, 470], [-70, 620], [70, 620], [-70, 770], [70, 770], [-70, 920], [70, 920], [0, 1065]].forEach((s) => seats.push(s as [number, number]));
  return <Svg bg={C.sky}><Cloud x={120} y={1500} s={1.1} /><Cloud x={930} y={1650} s={0.9} />
    <rect x={-40} y={560} width={1160} height={210} rx={40} fill={C.org} /><rect x={150} y={470} width={110} height={300} rx={50} fill={C.ink} /><rect x={820} y={470} width={110} height={300} rx={50} fill={C.ink} />
    <path d="M540 330 C650 330 720 400 720 520 V1060 C720 1200 620 1500 540 1740 C460 1500 360 1200 360 1060 V520 C360 400 430 330 540 330Z" fill={C.cream} /><path d="M420 425 C450 375 500 362 540 362 C580 362 630 375 660 425Z" fill={C.ink} />
    {seats.map(([x, y], i) => { const a = i === 0 ? 24.05 : 22.65 + (i - 1) * 0.12, p = k(t, a, a + 0.25, 0, 1, Easing.out(Easing.back(2))), c = i === 0 ? C.org : C.sea; return <g key={i} transform={`translate(${540 + x} ${y})`}><rect x={-52} y={-52} width={104} height={112} rx={22} fill="#D9D2BC" /><g transform={`scale(${p})`}><rect x={-46} y={0} width={92} height={56} rx={24} fill={c} /><circle cy={-14} r={30} fill={i % 3 === 1 ? "#8A5A3C" : i % 3 === 2 ? "#E6B98F" : "#C98F66"} /></g></g>; })}
    <Tag x={875} y={930} w={330} s={64} c={C.sea} o={k(t, 22.7, 23)}>8 people</Tag><Tag x={205} y={410} w={290} s={64} c={C.org} o={k(t, 24.05, 24.3)}>1 pilot</Tag></Svg>; };

const Window: React.FC<{ t: number }> = ({ t }) => { const p = k(t, 27.1, 29.4, 0, 1, lin), x = k(t, 25.9, 26.2);
  return <Svg bg="#E7DDC6"><rect y={1180} width={1080} height={740} fill="#D5C8AA" />
    <clipPath id="w"><rect x={250} y={380} width={580} height={740} rx={200} /></clipPath><rect x={205} y={335} width={670} height={830} rx={235} fill={C.cream} /><g clipPath="url(#w)"><rect x={250} y={380} width={580} height={480} fill={C.sky} /><rect x={250} y={850} width={580} height={300} fill={C.sea} /><Cloud x={720 - (t - 25) * 90} y={560} s={0.7} /><Cloud x={1150 - (t - 25) * 120} y={690} s={0.5} />
      <path d={`M${1000 - p * 620} 870 q90 -120 220 -100 q150 -90 280 20 q90 30 140 80Z`} fill={C.hill} /></g>
    <g transform={`translate(540 ${1010 + 1100 * k(t, 26.8, 27.2)})`}><rect x={-270} y={60} width={540} height={34} rx={17} fill={C.ink} /><path d="M-190 -60 H-70 L-86 60 H-174Z" fill={C.org} /><path d="M-70 -40 q50 5 30 45 q-8 18 -38 16" stroke={C.org} strokeWidth={14} fill="none" /><rect x={10} y={-20} width={190} height={80} rx={16} fill={C.gorse} /><T s={46} w={800} x={105} y={36} textAnchor="middle" fill={C.ink}>NUTS</T>
      <path d={`M-250 110 L${-250 + 500 * x} ${110 - 230 * x}`} stroke={C.ink} strokeWidth={26} strokeLinecap="round" opacity={x > 0 ? 1 : 0} /></g></Svg>; };

const Dial: React.FC<{ t: number }> = ({ t }) => { const a = k(t, 35.2, 36.75, 0, 318, Easing.inOut(Easing.quad)), r = a / 57.2958; const R = 330;
  return <Svg bg={C.gorse}><g transform="translate(540 790)"><rect x={-45} y={-470} width={90} height={90} rx={14} fill={C.ink} /><circle r={390} fill={C.ink} /><circle r={350} fill={C.cream} />
    <path d={`M0 0 V${-R} A${R} ${R} 0 ${a > 180 ? 1 : 0} 1 ${R * Math.sin(r)} ${-R * Math.cos(r)}Z`} fill={C.org} opacity={a > 1 ? 0.9 : 0} />
    {Array.from({ length: 60 }, (_, i) => <line key={i} y1={-340} y2={i % 5 ? -322 : -296} stroke={C.ink} strokeWidth={i % 5 ? 5 : 11} transform={`rotate(${i * 6})`} />)}
    <g transform={`rotate(${a})`}><rect x={-8} y={-310} width={16} height={350} rx={8} fill={C.ink} /></g><circle r={150} fill={C.cream} /><T s={190} w={800} textAnchor="middle" y={44} fill={C.ink}>{Math.round(a / 6)}</T><T s={50} w={700} textAnchor="middle" y={100} fill={C.ink}>seconds</T></g></Svg>; };

const Log: React.FC<{ t: number }> = ({ t }) => { const p = k(t, 39.2, 42.6, 0, 1, Easing.inOut(Easing.quad)), n = Math.floor(480 * p);
  return <Svg bg={C.sky}><T s={210} w={800} x={540} y={510} textAnchor="middle" fill={C.org}>{(n * 25).toLocaleString("en-US") + (p >= 1 ? "+" : "")}</T><T s={52} w={700} x={540} y={585} textAnchor="middle" fill={C.ink}>flights by one pilot</T>
    {Array.from({ length: 480 }, (_, i) => { const c = i % 30, r = Math.floor(i / 30); return <g key={i} transform={`translate(${83 + c * 31.5} ${650 + r * 37})`} fill={i < n ? (i % 7 === 3 ? C.org : C.sea) : "#B5D3D5"}><rect x={-3} y={-14} width={6} height={28} rx={3} /><rect x={-13} y={-6} width={26} height={6} rx={2} /><rect x={-6} y={9} width={12} height={4} rx={2} /></g>; })}
    <T s={44} w={500} x={540} y={1280} textAnchor="middle" fill={C.ink}>1 plane = 25 flights</T></Svg>; };

const School: React.FC<{ t: number }> = ({ t }) => { const w = k(t, 45.9, 48.7, 0, 1, lin), st = Math.sin(t * 11) * 20 * (w > 0 && w < 1 ? 1 : 0);
  return <Svg bg={C.sky}><Cloud x={260 - (t - 44) * 12} y={520} s={0.8} /><Cloud x={820 - (t - 44) * 12} y={430} s={0.6} /><path d="M0 1010 C260 900 480 960 700 925 C860 900 1000 930 1080 900 V1920 H0Z" fill={C.hill2} /><rect y={1130} width={1080} height={790} fill={C.hill} /><rect y={1150} width={1080} height={50} fill={C.sand} />
    <Plane x={230} y={1075} t={44.0} s={0.62} />
    <g transform="translate(800 1150)"><rect x={-190} y={-250} width={380} height={250} fill={C.cream} /><path d="M-215 -245 L0 -380 L215 -245Z" fill={C.org} /><rect x={-34} y={-440} width={68} height={80} fill={C.cream} /><path d="M-48 -436 L0 -490 L48 -436Z" fill={C.ink} /><g transform={`translate(0 -425) rotate(${Math.sin(t * 8) * 18})`}><path d="M-20 40 Q-18 6 0 4 Q18 6 20 40Z" fill={C.gorse} /></g><rect x={-38} y={-120} width={76} height={120} fill={C.ink} />{[-140, 82].map((x) => <rect key={x} x={x} y={-180} width={62} height={70} fill={C.sea} />)}<T s={50} w={800} y={-266} textAnchor="middle" fill={C.cream}>SCHOOL</T></g>
    <g transform={`translate(${410 + 340 * w} 1160)`}><path d={`M0 -70 L${-st} 0 M0 -70 L${st} 0`} stroke={C.ink} strokeWidth={18} strokeLinecap="round" /><rect x={-30} y={-165} width={60} height={105} rx={26} fill={C.heath} /><circle cy={-195} r={32} fill="#E6B98F" /><path d="M-32 -200 a32 32 0 0 1 64 0 q-30 -14 -64 0Z" fill="#6B4226" /><rect x={-58} y={-150} width={34} height={68} rx={12} fill={C.org} /></g></Svg>; };

const S: [React.FC<{ t: number }>, number][] = [[World, 0], [MapS, 6.1], [Runway, 14.15], [World, 17.45], [Cabin, 21.25], [Window, 25.2], [World, 29.6], [Dial, 33.95], [Log, 38.25], [School, 44.1], [World, 48.75]];
const Hud: React.FC<{ t: number; light: boolean }> = ({ t }) => { const v = Math.min(LAND, t), done = t >= LAND, p = v / LAND, pop = done ? 1 + 0.12 * Math.exp(-(t - LAND) * 5) : 1;
  return <svg width={1080} height={340} style={{ position: "absolute", top: 0 }}><rect x={50} y={130} width={980} height={172} rx={86} fill={done ? C.org : C.ink} />
    <g transform={`translate(228 216) scale(${pop})`}><T s={112} w={800} textAnchor="middle" y={40} fill={done ? C.cream : C.gorse} style={{ fontVariantNumeric: "tabular-nums" }}>{v.toFixed(1)}</T></g>
    <line x1={445} x2={940} y1={216} y2={216} stroke={done ? "#F6A78F" : "#48666D"} strokeWidth={14} strokeLinecap="round" /><line x1={445} x2={445 + 495 * p} y1={216} y2={216} stroke={C.cream} strokeWidth={14} strokeLinecap="round" /><circle cx={445} cy={216} r={16} fill={C.cream} /><circle cx={940} cy={216} r={22} fill={done ? C.gorse : C.org} stroke={C.cream} strokeWidth={6} />
    <Top x={445 + 495 * p} y={216} r={90} s={0.85} c={C.gorse} /></svg>; };
const Over: React.FC<{ t: number }> = ({ t }) => <svg width={1080} height={1920} style={{ position: "absolute", top: 0 }}>
  {t < 6.1 && <g opacity={1 - k(t, 5.7, 6)}><T s={128} w={800} x={540} y={450} textAnchor="middle" fill={C.ink}>{t < 3.2 ? "It lands before" : "The world's"}</T><T s={128} w={800} x={540} y={575} textAnchor="middle" fill={C.org}>{t < 3.2 ? "this video ends" : "shortest flight"}</T></g>}
  {t > 17.6 && t < 21.1 && <Tag x={540} y={470} w={560} s={165} c={C.org} o={k(t, 19.1, 19.4, 0, 1, out)}>1967</Tag>}
  {t > 30 && t < 33.8 && <Tag x={540} y={470} w={860} s={130} o={k(t, 31.0, 31.3, 0, 1, out)}>≈ 2 minutes</Tag>}
  {t >= LAND && <g opacity={k(t, LAND, LAND + 0.15)} transform={`translate(540 520) rotate(-5) scale(${1 + 0.5 * Math.exp(-(t - LAND) * 9)})`}><rect x={-400} y={-125} width={800} height={250} rx={30} fill={C.cream} stroke={C.org} strokeWidth={16} /><T s={180} w={800} textAnchor="middle" y={64} fill={C.org}>LANDED</T></g>}</svg>;
const Caps: React.FC<{ t: number }> = ({ t }) => { const c = CAPS.find((x) => t >= x.s && t < x.e); if (!c) return null; return <div style={{ position: "absolute", top: 1345, width: 1080, display: "flex", justifyContent: "center" }}><div style={{ background: C.cream, borderRadius: 60, padding: "10px 48px 18px", fontFamily: FONT, fontWeight: 800, fontSize: 88, lineHeight: 1.15, whiteSpace: "nowrap", display: "flex", gap: 24, color: C.ink }}>{c.words.map((w, i) => { const n = c.words[i + 1]; return <span key={i} style={{ color: t >= w.s - 0.03 && (!n || t < n.s - 0.03) ? C.org : C.ink }}>{w.w}</span>; })}</div></div>; };
export const Scene: React.FC = () => { const t = useCurrentFrame() / 30; const TR = 0.3;
  return <AbsoluteFill style={{ background: C.sky, overflow: "hidden" }}><Audio src={staticFile("mix.mp3")} />
    {S.map(([X, a], i) => { const nx = S[i + 1]; if ((i && t < a) || (nx && t > nx[1] + TR)) return null; const p = i ? k(t, a, a + TR, 0, 1, out) : 1; return <div key={i} style={{ position: "absolute", inset: 0, clipPath: p < 1 ? `inset(0 0 0 ${(1 - p) * 100}%)` : undefined }}><X t={t} /></div>; })}
    <Over t={t} /><Hud t={t} light /><Caps t={t} /></AbsoluteFill>; };
