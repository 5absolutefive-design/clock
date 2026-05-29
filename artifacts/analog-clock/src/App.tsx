import { useEffect, useState } from "react";

function AnalogClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const seconds = time.getSeconds();
  const minutes = time.getMinutes();
  const hours = time.getHours() % 12;

  const secondDeg = seconds * 6;
  const minuteDeg = minutes * 6 + seconds * 0.1;
  const hourDeg = hours * 30 + minutes * 0.5;

  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 10;

  function handCoords(deg: number, length: number) {
    const rad = (deg - 90) * (Math.PI / 180);
    return {
      x: cx + length * Math.cos(rad),
      y: cy + length * Math.sin(rad),
    };
  }

  const hourTip = handCoords(hourDeg, r * 0.52);
  const minuteTip = handCoords(minuteDeg, r * 0.72);
  const secondTip = handCoords(secondDeg, r * 0.8);
  const secondTail = handCoords(secondDeg + 180, r * 0.18);

  const tickMarks = Array.from({ length: 60 }, (_, i) => {
    const angle = (i * 6 - 90) * (Math.PI / 180);
    const isMajor = i % 5 === 0;
    const outerR = r * 0.92;
    const innerR = isMajor ? r * 0.79 : r * 0.85;
    return {
      x1: cx + outerR * Math.cos(angle),
      y1: cy + outerR * Math.sin(angle),
      x2: cx + innerR * Math.cos(angle),
      y2: cy + innerR * Math.sin(angle),
      isMajor,
    };
  });

  const numbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const numberPositions = numbers.map((n, i) => {
    const angle = (i * 30 - 90) * (Math.PI / 180);
    const nr = r * 0.68;
    return {
      n,
      x: cx + nr * Math.cos(angle),
      y: cy + nr * Math.sin(angle),
    };
  });

  return (
    <div className="clock-wrapper">
      <div className="clock-bezel">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ display: "block" }}
        >
          <defs>
            <radialGradient id="faceGrad" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#e8eef5" />
            </radialGradient>
          </defs>

          <circle cx={cx} cy={cy} r={r} fill="url(#faceGrad)" />

          {tickMarks.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.isMajor ? "#b0b8c5" : "#d0d8e3"}
              strokeWidth={t.isMajor ? 2.5 : 1.5}
              strokeLinecap="round"
            />
          ))}

          {numberPositions.map(({ n, x, y }) => (
            <text
              key={n}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={n === 12 || n === 6 || n === 3 || n === 9 ? 19 : 14}
              fontWeight={n === 12 || n === 6 || n === 3 || n === 9 ? "500" : "400"}
              fill="#7a8a9a"
              fontFamily="Inter, system-ui, sans-serif"
            >
              {n}
            </text>
          ))}

          <line
            x1={cx}
            y1={cy}
            x2={hourTip.x}
            y2={hourTip.y}
            stroke="#e040a0"
            strokeWidth={6}
            strokeLinecap="round"
          />

          <line
            x1={cx}
            y1={cy}
            x2={minuteTip.x}
            y2={minuteTip.y}
            stroke="#2a2f3a"
            strokeWidth={4}
            strokeLinecap="round"
          />

          <line
            x1={secondTail.x}
            y1={secondTail.y}
            x2={secondTip.x}
            y2={secondTip.y}
            stroke="#00c8d4"
            strokeWidth={2}
            strokeLinecap="round"
          />

          <circle cx={cx} cy={cy} r={7} fill="#3d7ef5" />
          <circle cx={cx} cy={cy} r={3} fill="#ffffff" />
        </svg>
      </div>

      <div className="clock-time-label">
        {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="app-bg">
      <AnalogClock />
    </div>
  );
}
