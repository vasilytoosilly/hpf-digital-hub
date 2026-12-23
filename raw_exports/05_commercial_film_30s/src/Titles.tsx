import { ease } from "./studio";

function enter(t: number, start: number, duration = 0.52) {
  const opacity = ease(start, start + duration, t);
  return { opacity, transform: `translateY(${(1 - opacity) * 1.9}cqh)` };
}

function Callouts({ t, points, aspect }: { t: number; points: number[][]; aspect: number }) {
  const wide = aspect > 1;
  const labels = ["39MM ULTRA-THIN", "43 KG ALUMINUM", "360° MOBILITY"];
  return (
    <>
      {points.map(([u, v], i) => {
        const x = 100 * u,
          y = 100 * v;
        const left = i === 1;
        const tx = left ? (wide ? 20 : 4) : wide ? 80 : 96;
        const ty = y + (left ? -6 : i === 2 ? -6 : 4);
        const progress = ease(8.02 + i * 0.22, 8.52 + i * 0.22, t);
        return (
          <div key={i} className="hud" style={{ opacity: progress }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <polyline
                points={`${x},${y} ${x + (left ? -4 : 4)},${ty} ${tx},${ty}`}
                vectorEffect="non-scaling-stroke"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset={1 - progress}
              />
            </svg>
            <i style={{ left: `${x}%`, top: `${y}%` }} />
            <b
              style={{
                left: `${tx}%`,
                bottom: `${100 - ty + 0.8}%`,
                transform: `translateX(${left ? 0 : -100}%)`,
              }}
            >
              {labels[i]}
            </b>
          </div>
        );
      })}
    </>
  );
}

export default function Titles({
  t,
  cover,
  points,
  aspect,
}: {
  t: number;
  cover: boolean;
  points: number[][];
  aspect: number;
}) {
  if (cover || t < 5)
    return (
      <div className="opening" style={{ opacity: cover ? 1 : 1 - ease(4.45, 4.97, t) }}>
        <img src="/hpf.svg" alt="HPF®" style={cover ? undefined : enter(t, 1.67)} />
        <h1>
          <span style={cover ? undefined : enter(t, 2.05)}>
            SMART DISPLAY<span className="period">.</span>
          </span>
          <span style={cover ? undefined : enter(t, 2.31)}>
            POWERFUL IMPACT<span className="period">.</span>
          </span>
        </h1>
      </div>
    );
  if (t < 10)
    return (
      <div className="fold" style={{ opacity: 1 - ease(9.35, 9.86, t) }}>
        <h2 style={enter(t, 5.13)}>
          FOLDABLE GOB LED
          <br />
          POSTER SCREEN DISPLAY<span className="period">.</span>
        </h2>
        <div className="degree" style={{ opacity: ease(5.5, 6, t) * (1 - ease(7.64, 8.03, t)) }}>
          180° FOLD
        </div>
        <Callouts t={t} points={points} aspect={aspect} />
      </div>
    );
  if (t < 15)
    return (
      <div className="armor" style={{ opacity: 1 - ease(14.41, 14.95, t) }}>
        <div className="eyebrow" style={enter(t, 10.36)}>
          1R1G1B &nbsp; / &nbsp; GLUE ON BOARD
        </div>
        <h2 style={enter(t, 12.55, 0.26)}>
          GOB ARMOR<span className="period">.</span>
        </h2>
        <p style={enter(t, 12.84)}>Waterproof · Drop &amp; Scratch Resistant</p>
      </div>
    );
  if (t < 20)
    return (
      <div className="optics" style={{ opacity: 1 - ease(19.32, 19.92, t) }}>
        {[
          [3840, "Hz", "Refresh Rate"],
          [750, "cd", "Peak Brightness"],
          [160, "°", "Viewing Angle"],
        ].map(([value, unit, label], i) => {
          const start = 15.24 + i * 0.68;
          return (
            <div key={label} style={enter(t, start)}>
              <h2>
                {i === 0 && ">"}
                {Math.round(+value * ease(start - 0.13, start + 0.7, t))}
                <small>{unit}</small>
              </h2>
              <div className="eyebrow">{label}</div>
            </div>
          );
        })}
      </div>
    );
  if (t < 25)
    return (
      <div className="splice" style={{ opacity: 1 - ease(24.51, 25, t) }}>
        <h2>
          <span style={enter(t, 20.25)}>ONE SCREEN.</span>{" "}
          <span style={enter(t, 21.58)}>
            OR THIRTEEN<span className="period">.</span>
          </span>
        </h2>
        <p style={enter(t, 22.38)}>Seamless Splicing · WiFi · USB · LAN · HDMI</p>
      </div>
    );
  return (
    <div className="finale" style={{ opacity: 1 - ease(29.25, 30, t) }}>
      <img src="/hpf.svg" alt="HPF®" style={enter(t, 25.98, 0.8)} />
      <strong style={enter(t, 26.38, 0.76)}>BRIGHTER TOGETHER</strong>
      <p style={enter(t, 26.94, 0.72)}>www.hpf.co.id</p>
    </div>
  );
}
