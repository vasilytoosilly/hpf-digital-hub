import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { SectionHeading, Segments } from "./ui";

const scale = [
  ["Display", "Manrope · 800", "64 / 68", "Brighter Together"],
  ["Headline", "Manrope · 700", "40 / 48", "Creating a Brighter Tomorrow"],
  ["Subheading", "Manrope · 650", "24 / 32", "Interactive Flat Panel"],
  [
    "Body / Brochures",
    "Inter · 400",
    "16 / 26",
    "Bring teams together with a clear view of every presentation, from the first row to the last.",
  ],
  ["Caption", "Inter · 500", "13 / 20", "HPF®  —  PT Sinar Ozora Lestari"],
  ["Technical Specs", "IBM Plex Mono · 400", "14 / 22", "P2.5 mm  /  3840 Hz  /  640 × 480 mm"],
];
const samples = [
  "Empowering Your Journey with Visual Excellence",
  "Hadirkan Visual Terbaik dalam Setiap Langkah Anda",
];
const fonts = ["Manrope Variable", "Inter Variable", "IBM Plex Mono"];
const defaults = { size: 52, weight: 750, tracking: -0.04 };

export default function Typography() {
  const [type, setType] = useState(defaults);
  const [text, setText] = useState(samples[0]);
  const [face, setFace] = useState(0);
  const [mode, setMode] = useState(0);
  const controls = [
    ["size", "Size", 12, 112, 1, "px"],
    ["weight", "Weight", face === 1 ? 100 : 200, face === 1 ? 900 : 800, 50, ""],
    ["tracking", "Tracking", -0.08, 0.2, 0.01, "em"],
  ] as const;
  function reset() {
    setType(defaults);
    setFace(0);
    setMode(0);
    setText(samples[0]);
  }
  return (
    <section id="typography">
      <SectionHeading number="04" title="Typography">
        Set bold, tightly spaced headlines in Manrope. Use Inter for long-form copy and IBM Plex
        Mono for technical specifications.
      </SectionHeading>
      <div className="box">
        {scale.map(([label, font, metrics, sample], i) => (
          <div className="scale-row" key={label}>
            <div>
              <h4>{label}</h4>
              <p>{font}</p>
              <code>{metrics} px</code>
            </div>
            <div className={`sample-${i}`}>{sample}</div>
          </div>
        ))}
      </div>
      <div className="subhead">
        <h3>Type Playground</h3>
        <Segments
          label="Preview mode"
          options={["Print Brochure", "High-Contrast LED"]}
          value={mode}
          onChange={setMode}
        />
      </div>
      <div className="lab type-lab box">
        <div className="tool-panel">
          <div className="flex items-center justify-between gap-2 mb-3">
            <label htmlFor="sample" className="font-semibold">
              Sample text
            </label>
            <Segments
              label="Insert sample text"
              options={["EN", "ID"]}
              value={samples.indexOf(text)}
              onChange={(i) => setText(samples[i])}
            />
          </div>
          <textarea
            id="sample"
            value={text}
            maxLength={350}
            onChange={(e) => setText(e.target.value)}
          />
          <select
            aria-label="Typeface"
            value={face}
            onChange={(e) => {
              const index = Number(e.target.value);
              setFace(index);
              if (index === 0)
                setType({ ...type, weight: Math.max(200, Math.min(800, type.weight)) });
            }}
          >
            {fonts.map((font, i) => (
              <option key={font} value={i}>
                {font.replace(" Variable", "")}
              </option>
            ))}
          </select>
          {controls.map(([key, label, min, max, step, unit]) => {
            const fixed = key === "weight" && face === 2;
            const value = fixed ? 400 : type[key];
            return (
              <label className="slider" key={key}>
                <span>
                  {label}
                  <code>
                    {value}
                    {unit}
                    {fixed ? " (fixed)" : ""}
                  </code>
                </span>
                <input
                  type="range"
                  aria-label={label}
                  value={value}
                  min={min}
                  max={max}
                  step={step}
                  disabled={fixed}
                  onChange={(e) => setType({ ...type, [key]: Number(e.target.value) })}
                />
              </label>
            );
          })}
          <button className="action mt-5" onClick={reset}>
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
        <div className={`type-stage ${mode ? "led" : ""}`}>
          <div
            style={{
              fontFamily: fonts[face],
              fontSize: type.size,
              fontWeight: face === 2 ? 400 : type.weight,
              letterSpacing: `${type.tracking}em`,
            }}
          >
            {text}
          </div>
        </div>
      </div>
    </section>
  );
}
