import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { contact } from "./brand";
import { Logo, SectionHeading, Segments } from "./ui";

const rules = [
  [
    "Reserve the top left",
    "Keep the HPF lockup on a quiet surface, with one H-height of clearspace. Give partners a separate position in the footer.",
  ],
  [
    "Protect the screen",
    "Keep the hardware and its display free of badges, QR codes, and partner logos. Never place them over the product image.",
  ],
  [
    "Anchor the footer",
    "Align the official INAPROC / Katalog Elektronik badge with the partner logo. Place the QR code in the opposite corner with a clear border of at least four modules. Test it at final size.",
  ],
];
const formats = [
  ["LED Poster", "1:3 LED poster display", "360 × 1080 px"],
  ["A4 Spec Sheet", "A4 technical spec sheet", "210 × 297 mm"],
  ["Instagram", "Instagram feed post · 4:5", "1080 × 1350 px"],
  ["Corporate", "Business card & email signature", "90 × 54 mm / Digital"],
];
const specs = [
  ["Operating system", "Android 11"],
  ["Touch input", "20–40 points"],
  ["Light source", "LED backlight"],
  ["Brightness", "450 cd/m²"],
  ["Built-in speakers", "2 × 16 W"],
];

function QR() {
  return <QRCodeSVG value={contact.site} size={100} marginSize={4} title="Scan to visit HPF" />;
}

function Guide() {
  const [zones, setZones] = useState(true);
  return (
    <section id="co-branding">
      <SectionHeading number="05" title="Co-Branding & QR">
        Make HPF the first point of recognition. Keep partner marks, QR codes, and e-Katalog
        credentials in a dedicated footer on posters and brochures.
      </SectionHeading>
      <div className="box guide">
        <div className="guide-demo">
          <div className={`flyer ${zones ? "zones" : ""}`}>
            <div className="flyer-head">
              <Logo />
              <span>01</span>
            </div>
            <strong>Interactive Flat Panel</strong>
            <div className="flyer-screen">
              <img src="/panel.webp" alt="HPF interactive flat panel" />
              <span>02</span>
            </div>
            <div className="flyer-foot">
              <div>
                INAPROC<small>Katalog Elektronik</small>
              </div>
              <b>Partner</b>
              <QR />
              <span>03</span>
            </div>
          </div>
        </div>
        <div className="tool-panel">
          <label className="switch">
            <input
              type="checkbox"
              role="switch"
              checked={zones}
              onChange={(e) => setZones(e.target.checked)}
            />
            Show safe zones
          </label>
          {rules.map(([title, detail], i) => (
            <div className="rule" key={title}>
              <h4>
                <code>0{i + 1}</code>
                {title}
              </h4>
              <p>{detail}</p>
            </div>
          ))}
          <p className="text-xs mt-6">
            Badge and partner names illustrate placement only. Use authorized artwork for
            publication.
          </p>
        </div>
      </div>
    </section>
  );
}

function Corporate() {
  return (
    <div className="corporate">
      {[false, true].map((signature) => (
        <div key={String(signature)} className={signature ? "signature" : "card"}>
          <Logo white={!signature} />
          <div>
            <strong>{contact.name}</strong>
            <address>{contact.address}</address>
            <a href="tel:+6281215971818">{contact.phone}</a>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <a href={contact.site} target="_blank" rel="noopener noreferrer">
              www.hpf.co.id
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}

function Mockup({ index }: { index: number }) {
  if (index === 3) return <Corporate />;
  if (index === 1)
    return (
      <div className="spec-sheet">
        <Logo />
        <strong>Interactive Flat Panel</strong>
        <p>Android Series</p>
        <img src="/panel.webp" alt="HPF Android Series" />
        <div className="spec-title">Technical specifications</div>
        {specs.map(([label, value]) => (
          <div className="spec-row" key={label}>
            <span>{label}</span>
            {value}
          </div>
        ))}
        <div className="sheet-bottom">
          <b>www.hpf.co.id</b>
          <QR />
        </div>
      </div>
    );
  return (
    <div className={index === 0 ? "poster led" : "social"}>
      <Logo white />
      <strong>
        {index === 0 ? (
          <>
            Brighter
            <br />
            Together
          </>
        ) : (
          <>
            Creating a<br />
            Brighter Tomorrow
          </>
        )}
      </strong>
      <span>www.hpf.co.id</span>
    </div>
  );
}

export default function Applications() {
  const [index, setIndex] = useState(0);
  return (
    <>
      <Guide />
      <section id="applications">
        <SectionHeading number="06" title="Live Applications">
          See how the HPF identity adapts from a tall LED screen to print, social media, and
          corporate communications.
        </SectionHeading>
        <Segments
          label="Application format"
          options={formats.map((f) => f[0])}
          value={index}
          onChange={setIndex}
        />
        <div className="box mt-5">
          <div className="mockup" key={index}>
            <Mockup index={index} />
          </div>
          <div className="row-control">
            <h4>{formats[index][1]}</h4>
            <code>{formats[index][2]}</code>
          </div>
        </div>
      </section>
    </>
  );
}
