import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Cpu, Layers, ScanEye, ShieldCheck, X } from "lucide-react";
import { Logo, SectionHeading, Segments } from "./ui";

const pillars = [
  [Cpu, "Precision Hardware", "Engineered for consistent, long-term performance."],
  [ScanEye, "Visual Clarity", "Sharp detail and true-to-life color in every setting."],
  [Layers, "Seamless Integration", "Technology that fits naturally into your workflow."],
  [ShieldCheck, "Reliable Support", "Expert guidance from installation to daily use."],
] as const;

const voices = [
  [
    [
      "Product headline",
      "Bring every idea into focus with HPF Interactive Flat Panels.",
      "The world’s most revolutionary display ever!",
    ],
    [
      "B2B proposal",
      "Our team will help you choose a display that fits your classrooms and connects to your existing devices.",
      "Our best-in-class ecosystem guarantees unparalleled results for all customers.",
    ],
    [
      "Social caption",
      "One screen, many voices. Bring your team together with HPF Conference Cameras.",
      "Don’t miss out! Get the ultimate camera NOW!!!",
    ],
  ],
  [
    [
      "Judul produk",
      "Perjelas setiap ide dengan Interactive Flat Panel HPF.",
      "Layar paling revolusioner di seluruh dunia!",
    ],
    [
      "Proposal B2B",
      "Tim kami akan membantu Anda memilih layar yang sesuai dengan ruang kelas dan perangkat yang sudah tersedia.",
      "Ekosistem unggulan kami menjamin hasil tak tertandingi bagi semua pelanggan.",
    ],
    [
      "Teks media sosial",
      "Satu layar, banyak suara. Satukan tim Anda dengan kamera konferensi HPF.",
      "Jangan sampai ketinggalan! Beli kamera terbaik SEKARANG!!!",
    ],
  ],
];

function Hero() {
  const [slide, setSlide] = useState(0);
  const names = ["Brighter Together", "Creating a Brighter Tomorrow", "Interactive Flat Panel"];
  return (
    <div
      className={`hero slide-${slide}`}
      role="region"
      aria-label="Brand showcase"
      aria-roledescription="carousel"
    >
      <div className="hero-art" key={slide} aria-live="polite">
        {slide === 0 ? (
          <Logo white />
        ) : slide === 1 ? (
          <strong>
            Creating a<br />
            Brighter Tomorrow
          </strong>
        ) : (
          <>
            <strong>
              Interactive
              <br />
              Flat Panel
            </strong>
            <img className="hero-product" src="/panel.webp" alt="HPF interactive flat panel" />
          </>
        )}
      </div>
      <div className="slide-steps">
        {names.map((name, i) => (
          <button
            key={name}
            onClick={() => setSlide(i)}
            aria-label={name}
            aria-pressed={i === slide}
          />
        ))}
      </div>
      <div className="slide-arrows">
        <button aria-label="Previous slide" onClick={() => setSlide((slide + 2) % 3)}>
          <ArrowLeft />
        </button>
        <button aria-label="Next slide" onClick={() => setSlide((slide + 1) % 3)}>
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}

export default function Core() {
  const [lang, setLang] = useState(0);
  return (
    <section id="core">
      <Hero />
      <SectionHeading number="01" title="Brand Core & Voice">
        Empowering your journey with visual excellence through advanced audio-visual, digital
        signage, and lighting solutions for education, business, and public spaces.
      </SectionHeading>
      <div className="four-grid pillars">
        {pillars.map(([Icon, title, body]) => (
          <article className="box" key={title}>
            <Icon size={28} strokeWidth={1.7} />
            <h4>{title}</h4>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <div className="subhead">
        <h3>Brand Voice</h3>
        <Segments
          options={["EN", "ID"]}
          label="Brand voice language"
          value={lang}
          onChange={setLang}
        />
      </div>
      <div lang={lang ? "id" : "en"}>
        <p className="mb-5">
          {lang
            ? "Sampaikan manfaat nyata dengan bahasa yang jelas, hangat, dan percaya diri."
            : "Speak with clarity, warmth, and confidence. Focus on what people can do with HPF technology."}
        </p>
        <div className="voice box">
          <div className="voice-row voice-head">
            <span>{lang ? "Konteks" : "Context"}</span>
            <span className="positive">
              <Check />
              {lang ? "Gunakan" : "Do"}
            </span>
            <span className="negative">
              <X />
              {lang ? "Hindari" : "Don’t"}
            </span>
          </div>
          {voices[lang].map(([label, yes, no]) => (
            <div className="voice-row" key={label}>
              <strong>{label}</strong>
              <p>
                <Check className="positive" />
                {yes}
              </p>
              <p>
                <X className="negative" />
                {no}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
