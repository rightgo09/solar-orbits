import { useState, useEffect, useRef, useCallback } from "react";

const PLANETS = [
  {
    name: "Mercury",
    nameJa: "水星",
    period: 87.97,
    sma: 0.387,
    color: "#b5b5b5",
    glow: "#c8c8c8",
    radius: 4,
    symbol: "☿",
  },
  {
    name: "Venus",
    nameJa: "金星",
    period: 224.70,
    sma: 0.723,
    color: "#f5c842",
    glow: "#ffe066",
    radius: 6,
    symbol: "♀",
  },
  {
    name: "Earth",
    nameJa: "地球",
    period: 365.25,
    sma: 1.000,
    color: "#4fa3e0",
    glow: "#7ec8ff",
    radius: 6,
    symbol: "⊕",
  },
  {
    name: "Mars",
    nameJa: "火星",
    period: 686.97,
    sma: 1.524,
    color: "#d9572b",
    glow: "#ff7a50",
    radius: 5,
    symbol: "♂",
  },
];

const AU_TO_KM = 149_597_870.7;
const ORBIT_SCALE = 130; // pixels per AU (for outermost = Mars ~1.524AU)
const SUN_RADIUS = 14;
const CANVAS_SIZE = 520;
const CENTER = CANVAS_SIZE / 2;

function getPosition(planet, dayT) {
  const angle = -(2 * Math.PI * dayT) / planet.period;
  return {
    x: CENTER + planet.sma * ORBIT_SCALE * Math.cos(angle - Math.PI / 2),
    y: CENTER + planet.sma * ORBIT_SCALE * Math.sin(angle - Math.PI / 2),
    angle,
  };
}

function distanceAU(p1, p2, dayT) {
  const pos1 = getPosition(p1, dayT);
  const pos2 = getPosition(p2, dayT);
  const dx = (pos1.x - pos2.x) / ORBIT_SCALE;
  const dy = (pos1.y - pos2.y) / ORBIT_SCALE;
  return Math.sqrt(dx * dx + dy * dy);
}

const SPEED_OPTIONS = [
  { label: "×1", value: 1 },
  { label: "×10", value: 10 },
  { label: "×50", value: 50 },
  { label: "×200", value: 200 },
  { label: "×1000", value: 1000 },
];

export default function SolarSystem() {
  const [dayT, setDayT] = useState(0);
  const [speed, setSpeed] = useState(50);
  const [running, setRunning] = useState(true);
  const [avgDistances, setAvgDistances] = useState({ Mercury: 0, Venus: 0, Mars: 0 });
  const [sampleCount, setSampleCount] = useState(0);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(null);
  const dayTRef = useRef(0);
  const avgRef = useRef({ Mercury: 0, Venus: 0, Mars: 0 });
  const countRef = useRef(0);
  const speedRef = useRef(speed);
  const runningRef = useRef(running);

  useEffect(() => { speedRef.current = speed; }, [speed]);
  useEffect(() => { runningRef.current = running; }, [running]);

  const tick = useCallback((timestamp) => {
    if (lastTimeRef.current === null) lastTimeRef.current = timestamp;
    const elapsed = (timestamp - lastTimeRef.current) / 1000; // seconds
    lastTimeRef.current = timestamp;

    if (runningRef.current) {
      dayTRef.current += elapsed * speedRef.current;
      const t = dayTRef.current;

      const earth = PLANETS[2];
      const targets = [PLANETS[0], PLANETS[1], PLANETS[3]]; // Mercury, Venus, Mars
      targets.forEach((p) => {
        const d = distanceAU(earth, p, t);
        avgRef.current[p.name] =
          (avgRef.current[p.name] * countRef.current + d) / (countRef.current + 1);
      });
      countRef.current += 1;

      setDayT(t);
      setAvgDistances({ ...avgRef.current });
      setSampleCount(countRef.current);
    }

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [tick]);

  const earth = PLANETS[2];
  const earthPos = getPosition(earth, dayT);

  const formatDays = (d) => {
    const y = Math.floor(d / 365.25);
    const rem = Math.floor(d % 365.25);
    if (y > 0) return `${y}年 ${rem}日`;
    return `${Math.floor(d)}日`;
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#05060f",
      color: "#e8e8f0",
      fontFamily: "'Courier New', 'Lucida Console', monospace",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "24px 16px",
    }}>
      {/* Title */}
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <div style={{ fontSize: 11, letterSpacing: 6, color: "#4a6fa5", marginBottom: 6, textTransform: "uppercase" }}>
          Inner Solar System
        </div>
        <div style={{ fontSize: 22, fontWeight: "bold", letterSpacing: 2, color: "#c8d8ff" }}>
          惑星の公転シミュレーション
        </div>
        <div style={{ marginTop: 8 }}>
          <span style={{ fontSize: 12, color: "#6a8fc0", letterSpacing: 2 }}>── 経過日数：</span>
          <span style={{ fontSize: 16, color: "#e8f4ff", fontWeight: "bold", letterSpacing: 1 }}>{formatDays(dayT)}</span>
          <span style={{ fontSize: 12, color: "#6a8fc0", letterSpacing: 2 }}> ──</span>
        </div>
      </div>

      {/* Main layout */}
      <div style={{ display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap", justifyContent: "center" }}>

        {/* Canvas */}
        <div style={{ position: "relative" }}>
          <svg
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            style={{ display: "block" }}
          >
            {/* Starfield */}
            {Array.from({ length: 120 }, (_, i) => {
              const sx = (((i * 137 + 11) * 9973) % CANVAS_SIZE);
              const sy = (((i * 251 + 17) * 6581) % CANVAS_SIZE);
              const sr = i % 5 === 0 ? 1.2 : 0.6;
              const op = 0.2 + (i % 7) * 0.08;
              return <circle key={i} cx={sx} cy={sy} r={sr} fill="white" opacity={op} />;
            })}

            {/* Orbit rings */}
            {PLANETS.map((p) => (
              <circle
                key={p.name + "-orbit"}
                cx={CENTER} cy={CENTER}
                r={p.sma * ORBIT_SCALE}
                fill="none"
                stroke={p.color}
                strokeWidth={p.name === "Earth" ? 1 : 0.5}
                strokeDasharray={p.name === "Earth" ? "4 6" : "2 8"}
                opacity={p.name === "Earth" ? 0.35 : 0.18}
              />
            ))}

            {/* Distance lines from Earth to other planets */}
            {[PLANETS[0], PLANETS[1], PLANETS[3]].map((p) => {
              const pos = getPosition(p, dayT);
              return (
                <line
                  key={p.name + "-line"}
                  x1={earthPos.x} y1={earthPos.y}
                  x2={pos.x} y2={pos.y}
                  stroke={p.color}
                  strokeWidth={0.8}
                  strokeDasharray="3 5"
                  opacity={0.45}
                />
              );
            })}

            {/* Sun glow */}
            <circle cx={CENTER} cy={CENTER} r={SUN_RADIUS + 14} fill="#ffcc0022" />
            <circle cx={CENTER} cy={CENTER} r={SUN_RADIUS + 7} fill="#ffaa0033" />
            <circle cx={CENTER} cy={CENTER} r={SUN_RADIUS} fill="#ffdd44" />
            <circle cx={CENTER} cy={CENTER} r={SUN_RADIUS - 3} fill="#fff5a0" />
            <text x={CENTER} y={CENTER + SUN_RADIUS + 14} textAnchor="middle" fontSize={9} fill="#ffcc44" opacity={0.7} fontFamily="monospace">太陽</text>

            {/* Planets */}
            {PLANETS.map((p) => {
              const pos = getPosition(p, dayT);
              return (
                <g key={p.name}>
                  {/* glow */}
                  <circle cx={pos.x} cy={pos.y} r={p.radius + 6} fill={p.glow} opacity={0.15} />
                  <circle cx={pos.x} cy={pos.y} r={p.radius + 3} fill={p.glow} opacity={0.2} />
                  <circle cx={pos.x} cy={pos.y} r={p.radius} fill={p.color} />
                  <circle cx={pos.x - p.radius * 0.3} cy={pos.y - p.radius * 0.3} r={p.radius * 0.4} fill="white" opacity={0.25} />
                  <text
                    x={pos.x}
                    y={pos.y - p.radius - 6}
                    textAnchor="middle"
                    fontSize={9}
                    fill={p.color}
                    opacity={0.9}
                    fontFamily="monospace"
                  >
                    {p.nameJa}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 240 }}>

          {/* Controls */}
          <div style={{
            background: "#0a0f1e",
            border: "1px solid #1a2a4a",
            borderRadius: 8,
            padding: "14px 16px",
          }}>
            <div style={{ fontSize: 12, letterSpacing: 3, color: "#a8c4ff", marginBottom: 10, fontWeight: "bold" }}>CONTROLS</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSpeed(opt.value)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 4,
                    border: speed === opt.value ? "1px solid #4a9eff" : "1px solid #1a2a4a",
                    background: speed === opt.value ? "#0d2040" : "transparent",
                    color: speed === opt.value ? "#7ec8ff" : "#3d5278",
                    cursor: "pointer",
                    fontSize: 11,
                    fontFamily: "monospace",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setRunning((r) => !r)}
              style={{
                width: "100%",
                padding: "7px",
                borderRadius: 4,
                border: "1px solid #1a3a5a",
                background: running ? "#0d2030" : "#1a0d0d",
                color: running ? "#4a9eff" : "#e05050",
                cursor: "pointer",
                fontFamily: "monospace",
                fontSize: 12,
                letterSpacing: 2,
              }}
            >
              {running ? "⏸ PAUSE" : "▶ RESUME"}
            </button>
          </div>

          {/* Distance panel */}
          {[PLANETS[0], PLANETS[1], PLANETS[3]].map((p) => {
            const dist = distanceAU(earth, p, dayT);
            const distKm = dist * AU_TO_KM;
            const avgDist = avgDistances[p.name];
            const avgKm = avgDist * AU_TO_KM;
            return (
              <div
                key={p.name}
                style={{
                  background: "#08091a",
                  border: `1px solid ${p.color}22`,
                  borderLeft: `3px solid ${p.color}`,
                  borderRadius: 8,
                  padding: "12px 14px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 14, color: p.color }}>{p.symbol}</span>
                  <span style={{ fontSize: 12, color: p.color, letterSpacing: 2 }}>{p.nameJa}</span>
                  <span style={{ fontSize: 9, color: "#2d3a52", marginLeft: "auto" }}>({p.name})</span>
                </div>

                <div style={{ marginBottom: 6 }}>
                  <div style={{ fontSize: 9, color: "#3d5278", letterSpacing: 2, marginBottom: 2 }}>現在の距離</div>
                  <div style={{ fontSize: 15, color: "#c8d8ff", fontWeight: "bold" }}>
                    {dist.toFixed(3)} <span style={{ fontSize: 10, color: "#4a6fa5" }}>AU</span>
                  </div>
                  <div style={{ fontSize: 10, color: "#4a5a78" }}>
                    {(distKm / 1e6).toFixed(2)} × 10⁶ km
                  </div>
                </div>

                <div style={{ borderTop: "1px solid #0f1a2e", paddingTop: 6 }}>
                  <div style={{ fontSize: 9, color: "#3d5278", letterSpacing: 2, marginBottom: 2 }}>平均距離</div>
                  <div style={{ fontSize: 13, color: "#8a9fc0" }}>
                    {avgDist.toFixed(3)} <span style={{ fontSize: 9, color: "#3d5278" }}>AU</span>
                  </div>
                  <div style={{ fontSize: 10, color: "#3a4a60" }}>
                    {(avgKm / 1e6).toFixed(2)} × 10⁶ km
                  </div>
                </div>

                {/* Distance bar */}
                <div style={{ marginTop: 8, background: "#0a0f1e", borderRadius: 3, height: 4, overflow: "hidden" }}>
                  <div style={{
                    height: "100%",
                    width: `${Math.min(100, (dist / 2.5) * 100)}%`,
                    background: `linear-gradient(90deg, ${p.color}88, ${p.glow})`,
                    borderRadius: 3,
                    transition: "width 0.1s",
                  }} />
                </div>
              </div>
            );
          })}

          {/* Orbital periods reference */}
          <div style={{
            background: "#060810",
            border: "1px solid #1a2a4a",
            borderRadius: 8,
            padding: "12px 14px",
          }}>
            <div style={{ fontSize: 10, letterSpacing: 3, color: "#4a6fa5", marginBottom: 8 }}>公転周期</div>
            {PLANETS.map((p) => (
              <div key={p.name} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: p.color }}>{p.nameJa}</span>
                <span style={{ fontSize: 11, color: "#4a5a78" }}>{p.period} 日</span>
              </div>
            ))}
          </div>

        </div>
      </div>

      <div style={{ marginTop: 16, fontSize: 9, color: "#1e2a40", letterSpacing: 2, textAlign: "center" }}>
        1 AU = 149,597,870.7 km ／ 軌道は円軌道で近似
      </div>
    </div>
  );
}
