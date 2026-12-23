import { useContext, useState } from "react";
import { ArrowDownUp, Check, Copy, X } from "lucide-react";
import { colors, contrast } from "./brand";
import { SectionHeading, Toast } from "./ui";

function Swatch({ index }: { index: number }) {
  const notify = useContext(Toast);
  const { name, hex, css, rgb, cmyk } = colors[index];
  const fields = [
    ["HEX", hex, hex],
    ["RGB", rgb.join(", "), `rgb(${rgb.join(", ")})`],
    ["CMYK", cmyk.join(" / "), cmyk.map((v) => `${v}%`).join(", ")],
    ["CSS", css, `var(${css})`],
  ];
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const text = document.createElement("textarea");
      text.value = value;
      document.body.append(text);
      text.select();
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } finally {
        text.remove();
      }
      if (!copied) {
        notify("Clipboard blocked. Select the value to copy it.");
        return;
      }
    }
    notify(`Copied ${value}`);
  }
  return (
    <article className="box swatch">
      <button
        className="swatch-face"
        style={{ background: hex, color: index < 5 ? "white" : "black" }}
        aria-label={`Copy ${name} HEX`}
        title="Copy HEX"
        onClick={() => copy(hex)}
      >
        <Copy size={17} />
      </button>
      <h4>{name}</h4>
      {fields.map(([label, display, value]) => (
        <button
          key={label}
          className="copy-row"
          title={`Copy ${value}`}
          onClick={() => copy(value)}
        >
          <span>{label}</span>
          <code>{display}</code>
          <Copy size={12} />
        </button>
      ))}
    </article>
  );
}

function ColorPicker({
  label,
  value,
  choose,
}: {
  label: string;
  value: number;
  choose: (index: number) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <div className="flex justify-between gap-2 mb-3">
        <strong>{label}</strong>
        <p>{colors[value].name}</p>
      </div>
      <div className="dot-list">
        {colors.map(({ name, hex }, i) => (
          <button
            className="color-dot"
            key={name}
            style={{ background: hex, color: i < 5 ? "white" : "black" }}
            aria-label={`${label}: ${name}`}
            title={name}
            aria-pressed={i === value}
            onClick={() => choose(i)}
          >
            {value === i && <Check size={15} />}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function PaletteLab() {
  const [fg, setFg] = useState(7);
  const [bg, setBg] = useState(0);
  const ratio = contrast(fg, bg);
  return (
    <section id="colors">
      <SectionHeading number="03" title="Color Palette">
        Lead with HPF Crimson. Pair it with neutral surfaces to keep product imagery and information
        in focus. Select any value to copy it.
      </SectionHeading>
      <h4 className="mb-4">Primary colors</h4>
      <div className="palette-grid primary-grid">
        <Swatch index={0} />
        <Swatch index={1} />
      </div>
      <h4 className="mt-7 mb-4">Neutrals</h4>
      <div className="palette-grid">
        {colors.slice(2).map((color, i) => (
          <Swatch key={color.name} index={i + 2} />
        ))}
      </div>
      <p className="mt-3 text-xs">
        CMYK values are approximate percentages. Proof against your printer’s color profile.
      </p>
      <div className="subhead">
        <h3>WCAG & LED Readability</h3>
      </div>
      <div className="lab box">
        <div className="tool-panel">
          <ColorPicker label="Foreground" value={fg} choose={setFg} />
          <button
            className="action swap"
            onClick={() => {
              setBg(fg);
              setFg(bg);
            }}
          >
            <ArrowDownUp size={14} />
            Swap colors
          </button>
          <ColorPicker label="Background" value={bg} choose={setBg} />
          <div className="readout" aria-live="polite">
            <div className="flex justify-between items-center gap-2 mb-4">
              <h4>Contrast ratio</h4>
              <strong>{ratio.toFixed(2)}:1</strong>
            </div>
            {["Normal text", "Large text"].map((size, i) => (
              <div key={size} className="flex items-center gap-2 mt-2 text-[13px]">
                <span className="mr-auto">{size}</span>
                {(i ? [3, 4.5] : [4.5, 7]).map((target, j) => (
                  <span
                    key={target}
                    title={`Minimum ${target}:1`}
                    className={`result ${ratio >= target ? "positive" : "negative"}`}
                  >
                    {ratio >= target ? <Check size={14} /> : <X size={14} />}
                    {j ? "AAA" : "AA"} {ratio >= target ? "Pass" : "Fail"}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div
          className="led legibility"
          style={{ background: colors[bg].hex, color: colors[fg].hex }}
        >
          <span>HPF®</span>
          <strong>
            Brighter
            <br />
            Together
          </strong>
          <span>Creating a Brighter Tomorrow</span>
        </div>
      </div>
      <p className="mt-3 text-xs">
        WCAG 2.2 thresholds: AA 4.5:1, AAA 7:1 for normal text; AA 3:1, AAA 4.5:1 for large text.
        The LED preview simulates pixel texture, not physical brightness.
      </p>
    </section>
  );
}
