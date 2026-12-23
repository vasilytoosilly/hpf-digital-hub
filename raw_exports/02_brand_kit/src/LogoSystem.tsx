import { useState } from "react";
import { Check, X } from "lucide-react";
import { AssetLinks, Logo, SectionHeading } from "./ui";

const surfaces = [
  ["HPF Crimson", "#C8102E"],
  ["Deep Obsidian", "#0A0A0C"],
  ["Pure White", "#FFFFFF"],
  ["Architectural Photo Grid", "url(/architecture.webp) center/cover"],
];
const misuse = ["Do not stretch", "No unapproved tints", "No drop shadows", "Avoid busy imagery"];

export default function LogoSystem() {
  const [surface, setSurface] = useState(0);
  const [grid, setGrid] = useState(false);
  return (
    <section id="logo">
      <SectionHeading number="02" title="Logo System">
        Keep the HPF® mark and BRIGHTER TOGETHER tagline together. Use the crimson lockup on white
        and the white lockup on dark or crimson surfaces.
      </SectionHeading>
      <div className="box">
        <div className="row-control">
          <h4>Logo Playground</h4>
          <label className="switch">
            <input
              type="checkbox"
              role="switch"
              checked={grid}
              onChange={(e) => setGrid(e.target.checked)}
            />
            Clearspace & construction grid
          </label>
        </div>
        <div
          className={`stage ${surface === 3 ? "photo-grid" : ""} ${grid ? "with-grid" : ""}`}
          style={{
            backgroundColor: surface === 3 ? "#121216" : surfaces[surface][1],
            color: surface === 2 ? "#0A0A0C" : "#fff",
          }}
        >
          {surface === 3 && (
            <div className="photos">
              <i />
              <i />
              <i />
              <i />
            </div>
          )}
          <div className="construction">
            <div className="safe-logo">
              <Logo white={surface !== 2} />
            </div>
            {grid && (
              <>
                <span>1× H</span>
                <span>1× H</span>
                <span>1× H</span>
                <span>1× H</span>
                <i />
                <i />
              </>
            )}
          </div>
        </div>
        <div className="row-control">
          <div className="flex gap-3 items-center" role="group" aria-label="Logo surface">
            {surfaces.map(([name, fill], i) => (
              <button
                className="color-dot"
                key={name}
                aria-label={name}
                title={name}
                aria-pressed={i === surface}
                style={{ background: fill, color: i === 2 ? "black" : "white" }}
                onClick={() => setSurface(i)}
              >
                {surface === i && <Check size={16} />}
              </button>
            ))}
          </div>
          <p>
            {surfaces[surface][0]} {surface !== 3 && <code>{surfaces[surface][1]}</code>}
          </p>
        </div>
      </div>
      <div className="logo-info">
        <p>
          <strong>Clearspace</strong>Leave one H-height on all sides.
        </p>
        <p>
          <strong>Suggested print minimum</strong>30 mm wide
        </p>
        <p>
          <strong>Suggested digital minimum</strong>120 px wide
        </p>
      </div>
      <AssetLinks />
      <div className="subhead">
        <h3>Logo Misuse</h3>
      </div>
      <div className="four-grid">
        {misuse.map((label, i) => (
          <div className="box" key={label}>
            <div className={`misuse misuse-${i}`}>
              <Logo />
            </div>
            <div className="flex gap-2 items-center p-4 text-[13px] font-medium">
              <X size={17} className="negative" />
              {label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
