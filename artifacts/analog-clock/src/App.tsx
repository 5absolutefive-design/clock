import { useEffect, useState } from "react";

function useTime(interval = 1000) {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return time;
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const start = ((startDeg - 90) * Math.PI) / 180;
  const end = ((endDeg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(start);
  const y1 = cy + r * Math.sin(start);
  const x2 = cx + r * Math.cos(end);
  const y2 = cy + r * Math.sin(end);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
}

function dotPos(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function openClock(type: number) {
  window.open(`${window.location.pathname}?clock=${type}`, "_blank");
}

// ── TYPE 1: Minimal White Analog ──────────────────────────────────────────────
function ClockType1({ size = 220 }: { size?: number }) {
  const time = useTime();
  const s = time.getSeconds();
  const m = time.getMinutes();
  const h = time.getHours() % 12;
  const sz = size, cx = sz / 2, cy = sz / 2, r = sz / 2 - 8;

  function hand(deg: number, len: number) {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + len * Math.cos(rad), y: cy + len * Math.sin(rad) };
  }

  const hourTip = hand(h * 30 + m * 0.5, r * 0.52);
  const minTip = hand(m * 6 + s * 0.1, r * 0.72);
  const secTip = hand(s * 6, r * 0.8);
  const secTail = hand(s * 6 + 180, r * 0.18);

  const ticks = Array.from({ length: 60 }, (_, i) => {
    const ang = ((i * 6 - 90) * Math.PI) / 180;
    const maj = i % 5 === 0;
    return {
      x1: cx + r * 0.91 * Math.cos(ang), y1: cy + r * 0.91 * Math.sin(ang),
      x2: cx + (maj ? r * 0.79 : r * 0.85) * Math.cos(ang),
      y2: cy + (maj ? r * 0.79 : r * 0.85) * Math.sin(ang), maj,
    };
  });

  const nums = [12,1,2,3,4,5,6,7,8,9,10,11].map((n, i) => {
    const a = ((i * 30 - 90) * Math.PI) / 180;
    return { n, x: cx + r * 0.66 * Math.cos(a), y: cy + r * 0.66 * Math.sin(a) };
  });

  return (
    <div className="bezel-light">
      <svg width={sz} height={sz} viewBox={`0 0 ${sz} ${sz}`}>
        <defs>
          <radialGradient id="fg1" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#fff" />
            <stop offset="100%" stopColor="#e8eef5" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill="url(#fg1)" />
        {ticks.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
            stroke={t.maj ? "#b0b8c5" : "#d0d8e3"} strokeWidth={t.maj ? 2 : 1.2} strokeLinecap="round" />
        ))}
        {nums.map(({ n, x, y }) => (
          <text key={n} x={x} y={y} textAnchor="middle" dominantBaseline="central"
            fontSize={[12,3,6,9].includes(n) ? 13 : 10} fontWeight={[12,3,6,9].includes(n) ? "500" : "400"}
            fill="#7a8a9a" fontFamily="Inter,sans-serif">{n}</text>
        ))}
        <line x1={cx} y1={cy} x2={hourTip.x} y2={hourTip.y} stroke="#e040a0" strokeWidth={5} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={minTip.x} y2={minTip.y} stroke="#2a2f3a" strokeWidth={3.5} strokeLinecap="round" />
        <line x1={secTail.x} y1={secTail.y} x2={secTip.x} y2={secTip.y} stroke="#00c8d4" strokeWidth={1.8} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={6} fill="#3d7ef5" />
        <circle cx={cx} cy={cy} r={2.5} fill="#fff" />
      </svg>
    </div>
  );
}

// ── TYPE 2: Dark Digital + Circular Ring ─────────────────────────────────────
function ClockType2({ size = 220 }: { size?: number }) {
  const time = useTime(100);
  const s = time.getSeconds() + time.getMilliseconds() / 1000;
  const m = time.getMinutes();
  const h = time.getHours();

  const sz = size, cx = sz / 2, cy = sz / 2;
  const ringR = sz / 2 - 18;
  const secDeg = (s / 60) * 360;
  const secPath = secDeg > 0.5 ? arcPath(cx, cy, ringR, 0, secDeg) : "";
  const dotP = dotPos(cx, cy, ringR, secDeg);
  const tailDot = dotPos(cx, cy, ringR, 0);

  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const dayName = days[time.getDay()];
  const monthName = months[time.getMonth()];
  const dateNum = time.getDate();
  const hStr = String(h).padStart(2, "0");
  const mStr = String(m).padStart(2, "0");

  const fs = sz / 220;

  return (
    <svg width={sz} height={sz} viewBox={`0 0 ${sz} ${sz}`}>
      <defs>
        <radialGradient id="darkBg2" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#1a2535" />
          <stop offset="100%" stopColor="#0d1520" />
        </radialGradient>
        <filter id="glow2">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width={sz} height={sz} rx={sz/2} fill="url(#darkBg2)" />
      <circle cx={cx} cy={cy} r={ringR} fill="none" stroke="#1e3040" strokeWidth={3} />
      {secPath && (
        <path d={secPath} fill="none" stroke="#00d4e8" strokeWidth={3}
          strokeLinecap="round" filter="url(#glow2)" />
      )}
      <circle cx={dotP.x} cy={dotP.y} r={5} fill="#00d4e8" filter="url(#glow2)" />
      <circle cx={tailDot.x} cy={tailDot.y} r={3.5} fill="#ffffff" opacity={0.5} />
      <text x={cx - 28 * fs} y={cy - 10 * fs} textAnchor="middle" fill="#aac0d0" fontSize={11 * fs} fontFamily="Inter,sans-serif">{dayName}</text>
      <text x={cx - 28 * fs} y={cy + 8 * fs} textAnchor="middle" fill="#ffffff" fontSize={13 * fs} fontWeight="600" fontFamily="Inter,sans-serif">{monthName} {dateNum}</text>
      <text x={cx + 32 * fs} y={cy + 7 * fs} textAnchor="middle" fill="#ffffff" fontSize={26 * fs} fontWeight="700" fontFamily="Inter,sans-serif">{hStr}:{mStr}</text>
    </svg>
  );
}

// ── TYPE 3: Dark Analog + Colored Arc Rings ───────────────────────────────────
function ClockType3({ size = 220 }: { size?: number }) {
  const time = useTime(50);
  const s = time.getSeconds() + time.getMilliseconds() / 1000;
  const m = time.getMinutes() + s / 60;
  const h = (time.getHours() % 12) + m / 60;

  const sz = size, cx = sz / 2, cy = sz / 2;
  const faceR = sz / 2 - 38;
  const secRingR = sz / 2 - 10;
  const minRingR = sz / 2 - 22;
  const hrRingR  = sz / 2 - 34;

  const sDeg = (s / 60) * 360;
  const mDeg = (m / 60) * 360;
  const hDeg = (h / 12) * 360;

  function hand(deg: number, len: number) {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + len * Math.cos(rad), y: cy + len * Math.sin(rad) };
  }
  const hrTip = hand(hDeg, faceR * 0.5);
  const minTip = hand(mDeg, faceR * 0.72);
  const secTip = hand(sDeg, faceR * 0.85);

  const nums = [12,1,2,3,4,5,6,7,8,9,10,11].map((n, i) => {
    const a = ((i * 30 - 90) * Math.PI) / 180;
    return { n, x: cx + faceR * 0.75 * Math.cos(a), y: cy + faceR * 0.75 * Math.sin(a) };
  });

  return (
    <svg width={sz} height={sz} viewBox={`0 0 ${sz} ${sz}`}>
      <defs>
        <filter id="glow3">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <circle cx={cx} cy={cy} r={sz/2-2} fill="#1a1a1a" />
      <circle cx={cx} cy={cy} r={secRingR} fill="none" stroke="#2a2a2a" strokeWidth={4} />
      <circle cx={cx} cy={cy} r={minRingR} fill="none" stroke="#2a2a2a" strokeWidth={4} />
      <circle cx={cx} cy={cy} r={hrRingR}  fill="none" stroke="#2a2a2a" strokeWidth={4} />
      {sDeg > 0.5 && <path d={arcPath(cx,cy,secRingR,0,sDeg)} fill="none" stroke="#ff3366" strokeWidth={4} strokeLinecap="round" filter="url(#glow3)" />}
      {mDeg > 0.5 && <path d={arcPath(cx,cy,minRingR,0,mDeg)} fill="none" stroke="#ccff00" strokeWidth={4} strokeLinecap="round" filter="url(#glow3)" />}
      {hDeg > 0.5 && <path d={arcPath(cx,cy,hrRingR,0,hDeg)}  fill="none" stroke="#00ff88" strokeWidth={4} strokeLinecap="round" filter="url(#glow3)" />}
      {(() => { const p = dotPos(cx,cy,secRingR,sDeg); return <circle cx={p.x} cy={p.y} r={6} fill="#ff3366" filter="url(#glow3)" />; })()}
      {(() => { const p = dotPos(cx,cy,minRingR,mDeg); return <circle cx={p.x} cy={p.y} r={6} fill="#ccff00" filter="url(#glow3)" />; })()}
      {(() => { const p = dotPos(cx,cy,hrRingR,hDeg);  return <circle cx={p.x} cy={p.y} r={6} fill="#00ff88" filter="url(#glow3)" />; })()}
      <circle cx={cx} cy={cy} r={faceR} fill="#222" />
      {nums.map(({ n, x, y }) => (
        <text key={n} x={x} y={y} textAnchor="middle" dominantBaseline="central"
          fontSize={10} fill="#666" fontFamily="Inter,sans-serif">{n}</text>
      ))}
      <line x1={cx} y1={cy} x2={hrTip.x} y2={hrTip.y} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={minTip.x} y2={minTip.y} stroke="#fff" strokeWidth={2} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={secTip.x} y2={secTip.y} stroke="#ccff00" strokeWidth={1.5} strokeLinecap="round" filter="url(#glow3)" />
      <circle cx={cx} cy={cy} r={4} fill="#fff" />
      <circle cx={cx} cy={cy} r={1.8} fill="#1a1a1a" />
    </svg>
  );
}

// ── TYPE 4: Dark Analog + Red Sector ─────────────────────────────────────────
function ClockType4({ size = 220 }: { size?: number }) {
  const time = useTime(50);
  const s = time.getSeconds() + time.getMilliseconds() / 1000;
  const m = time.getMinutes() + s / 60;
  const h = (time.getHours() % 12) + m / 60;

  const sz = size, cx = sz / 2, cy = sz / 2, r = sz / 2 - 8;
  const hDeg = (h / 12) * 360;
  const mDeg = (m / 60) * 360;
  const sDeg = (s / 60) * 360;

  const startAngle = ((0 - 90) * Math.PI) / 180;
  const endAngle = ((hDeg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startAngle);
  const y1 = cy + r * Math.sin(startAngle);
  const x2 = cx + r * Math.cos(endAngle);
  const y2 = cy + r * Math.sin(endAngle);
  const large = hDeg > 180 ? 1 : 0;
  const sectorPath = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;

  const hInt = Math.floor(h);
  const hLabel = String(hInt === 0 ? 12 : hInt).padStart(2, "0");

  function hand(deg: number, len: number) {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + len * Math.cos(rad), y: cy + len * Math.sin(rad) };
  }
  const minTip = hand(mDeg, r * 0.68);
  const secTip = hand(sDeg, r * 0.82);
  const secTail = hand(sDeg + 180, r * 0.15);
  const labelDot = dotPos(cx, cy, r * 0.58, hDeg / 2);

  return (
    <svg width={sz} height={sz} viewBox={`0 0 ${sz} ${sz}`}>
      <defs>
        <filter id="redglow">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill="#1a1a1a" />
      <path d={sectorPath} fill="#c0392b" opacity={0.9} filter="url(#redglow)" />
      <text x={labelDot.x} y={labelDot.y} textAnchor="middle" dominantBaseline="central"
        fontSize={20} fontWeight="700" fill="#fff" fontFamily="Inter,sans-serif" opacity={0.9}>{hLabel}</text>
      <circle cx={cx} cy={cy} r={r * 0.04} fill="#555" />
      <line x1={secTail.x} y1={secTail.y} x2={secTip.x} y2={secTip.y} stroke="#e0e0e0" strokeWidth={1.5} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={minTip.x} y2={minTip.y} stroke="#ffffff" strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <circle cx={cx} cy={cy} r={3.5} fill="#aaa" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2e2e2e" strokeWidth={2} />
    </svg>
  );
}

// ── Fullscreen single clock view ──────────────────────────────────────────────
const CLOCK_META = [
  { id: 1, label: "Type 1 — Minimal",      bg: "full-bg-light" },
  { id: 2, label: "Type 2 — Digital Ring", bg: "full-bg-dark" },
  { id: 3, label: "Type 3 — Arc Rings",    bg: "full-bg-dark" },
  { id: 4, label: "Type 4 — Sector",       bg: "full-bg-dark" },
];

function FullscreenClock({ type }: { type: number }) {
  const meta = CLOCK_META.find(m => m.id === type) ?? CLOCK_META[0];
  const sz = Math.min(window.innerWidth, window.innerHeight) * 0.72;

  return (
    <div className={`fullscreen-wrap ${meta.bg}`}>
      <div className="full-label">{meta.label}</div>
      <div className="full-clock">
        {type === 1 && <ClockType1 size={sz} />}
        {type === 2 && <ClockType2 size={sz} />}
        {type === 3 && <ClockType3 size={sz} />}
        {type === 4 && <ClockType4 size={sz} />}
      </div>
    </div>
  );
}

// ── App Layout ─────────────────────────────────────────────────────────────────
export default function App() {
  const params = new URLSearchParams(window.location.search);
  const clockParam = params.get("clock");
  const clockType = clockParam ? parseInt(clockParam, 10) : null;

  if (clockType && clockType >= 1 && clockType <= 4) {
    return <FullscreenClock type={clockType} />;
  }

  return (
    <div className="app-bg">
      <h1 className="page-title">Clock Collection</h1>
      <div className="cards-grid">
        {[
          { type: 1, label: "Type 1 — Minimal",      cardClass: "card-light", inner: <ClockType1 /> },
          { type: 2, label: "Type 2 — Digital Ring", cardClass: "card-dark",  inner: <ClockType2 /> },
          { type: 3, label: "Type 3 — Arc Rings",    cardClass: "card-dark",  inner: <ClockType3 /> },
          { type: 4, label: "Type 4 — Sector",       cardClass: "card-dark",  inner: <ClockType4 /> },
        ].map(({ type, label, cardClass, inner }) => (
          <div
            key={type}
            className={`card ${cardClass}`}
            onClick={() => openClock(type)}
            title="Click to open fullscreen"
          >
            <div className={`card-label ${cardClass === "card-dark" ? "light-label" : ""}`}>{label}</div>
            {inner}
            <div className="click-hint">Click to expand</div>
          </div>
        ))}
      </div>
    </div>
  );
}
