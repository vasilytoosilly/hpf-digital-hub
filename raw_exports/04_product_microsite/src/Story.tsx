import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  Cable,
  Check,
  Droplets,
  Hammer,
  Layers,
  MonitorPlay,
  Move3D,
  Network,
  ScanLine,
  Smartphone,
  ThermometerSun,
  Usb,
  Weight,
  Wifi,
} from "lucide-react";
import Media, { useSite } from "./Media";

function Fold() {
  const { t, assets } = useSite();
  const [demo, setDemo] = useState(false);
  const still = assets.fold && !assets.fold.video;
  useEffect(() => {
    setDemo(false);
  }, [assets.fold]);
  const section = useRef<HTMLElement>(null);
  const [angle, setAngle] = useState(0);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (reduced.matches || !section.current) return;
      const { top, height } = section.current.getBoundingClientRect();
      const distance = height - section.current.firstElementChild!.clientHeight;
      const progress =
        (-top + parseFloat(getComputedStyle(section.current).scrollMarginTop)) / distance;
      if (progress >= -0.15 && progress <= 1.15)
        setAngle(Math.max(0, Math.min(180, Math.round(progress * 180))));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const features = [
    [ThermometerSun, t("Heat-dissipating aircraft aluminum", "Aluminium pesawat pelepas panas")],
    [Layers, t("39mm slim profile", "Profil tipis 39mm")],
    [Weight, t("43kg lightweight frame", "Rangka ringan 43kg")],
    [Move3D, t("4 × 360° swivel wheels", "4 roda putar 360°")],
  ] as const;
  return (
    <section id="foldable" ref={section}>
      <div className="fold-sticky">
        <div className="wrap split">
          <Media
            name="fold"
            className="fold-scene"
            progress={angle / 180}
            showDefault={still && demo}
          >
            <div className="device" style={{ "--fold": `-${angle}deg` } as CSSProperties}>
              <div className="half top-panel">
                <div className="back">
                  <img src="/media/hpf.png" alt="HPF" />
                </div>
              </div>
              <div className="half bottom-panel" />
              <div className="feet">
                <i />
                <i />
              </div>
            </div>
            <div className="dimension">
              {angle === 180
                ? t("Transport mode", "Mode transportasi")
                : t("Standing height · 2050mm", "Tinggi tegak · 2050mm")}
            </div>
          </Media>
          <div className="copy reveal">
            <div className="eyebrow">{t("Foldable design", "Desain lipat")}</div>
            <h2>
              {t("Built to fold.", "Siap dilipat.")}
              <br />
              {t("Engineered to move.", "Mudah dipindah.")}
            </h2>
            <div className="features">
              {features.map(([Icon, text]) => (
                <div key={text}>
                  <Icon />
                  {text}
                </div>
              ))}
            </div>
            {still && !demo ? (
              <button className="cta" onClick={() => setDemo(true)}>
                {t("Show folding demo", "Lihat demo lipat")}
              </button>
            ) : (
              <label className="range">
                <span>
                  {t("Fold angle", "Sudut lipatan")} <output>{angle}°</output>
                </span>
                <input
                  type="range"
                  min="0"
                  max="180"
                  value={angle}
                  style={{ "--level": `${angle / 1.8}%` } as CSSProperties}
                  onChange={(e) => setAngle(Number(e.target.value))}
                />
                <span className="mono">
                  0° <span>180°</span>
                </span>
              </label>
            )}
            {still && demo && (
              <button onClick={() => setDemo(false)}>
                {t("View still image", "Lihat gambar")}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Armor() {
  const { t } = useSite();
  const [test, setTest] = useState(0);
  const [run, setRun] = useState(0);
  const tests = [
    [
      Droplets,
      t("Water Splash", "Percikan Air"),
      t(
        "The waterproof GOB surface shields the LEDs from splashes at busy café counters.",
        "Permukaan GOB kedap air melindungi LED dari percikan di konter kafe.",
      ),
    ],
    [
      Hammer,
      t("Impact / Drop", "Benturan / Jatuh"),
      t(
        "The bonded layer helps resist drops and knocks as you move between exhibition booths.",
        "Lapisan pelindung membantu menahan benturan saat berpindah antarstan pameran.",
      ),
    ],
    [
      ScanLine,
      t("Scratch & Dust", "Goresan & Debu"),
      t(
        "A smooth, scratch-resistant finish keeps dust out of the gaps between pixels in malls and lobbies.",
        "Permukaan halus tahan gores mencegah debu masuk ke celah piksel di mal dan lobi.",
      ),
    ],
  ] as const;
  return (
    <section id="armor" className="band">
      <div className="wrap split">
        <div className="copy reveal">
          <div className="eyebrow">{t("GOB Armor", "Proteksi GOB")}</div>
          <h2>{t("Protection down to the pixel.", "Perlindungan tiap piksel.")}</h2>
          <p>
            {t(
              "Bare SMD LEDs sit exposed on the tile. Glue on Board (GOB) seals them beneath a clear, protective layer.",
              "LED SMD biasa terbuka di permukaan modul. Glue on Board (GOB) melapisinya dengan pelindung transparan.",
            )}
          </p>
          <div className="tests">
            {tests.map(([Icon, label, description], i) => (
              <button
                key={label}
                aria-pressed={test === i}
                onClick={() => {
                  setTest(i);
                  setRun(run + 1);
                }}
              >
                <Icon />
                {label}
                {test === i && (
                  <>
                    <Check className="ml-auto" />
                    <span>{description}</span>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>
        <Media
          name="armor"
          className="macro reveal"
          frame={(content) => (
            <>
              {content}
              <div key={run} className={`effect test-${test}`}>
                <i />
                <i />
                <i />
              </div>
              <div className="lab-label mono">
                <span />
                GOB / {tests[test][1]}
              </div>
            </>
          )}
        >
          <img
            src="/media/gob.webp"
            loading="lazy"
            alt={t(
              "Water beading on a sealed LED tile",
              "Tetesan air di atas modul LED berlapis GOB",
            )}
          />
        </Media>
      </div>
    </section>
  );
}

function Splicing() {
  const { t } = useSite();
  const [units, setUnits] = useState(3);
  return (
    <section id="splicing" className="band centered">
      <div className="wrap">
        <div className="reveal">
          <div className="eyebrow">{t("Seamless splicing", "Sambungan tanpa batas")}</div>
          <h2>{t("One image. Any scale.", "Satu gambar. Berbagai ukuran.")}</h2>
          <p>
            {t(
              "Start with a single poster. Join up to 13 units for a frameless video wall, depending on your model.",
              "Mulai dengan satu poster. Gabungkan hingga 13 unit menjadi satu layar tanpa bingkai, sesuai model.",
            )}
          </p>
        </div>
        <Media
          name="splicing"
          className="splice-scene"
          frame={(content) => (
            <div className="wall" style={{ width: `${(100 * units) / 6}%` }}>
              {content}
              <div className="slats" key={units}>
                {Array.from({ length: units }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
            </div>
          )}
        >
          <img src="/media/panorama.webp" alt="HPF LED" loading="lazy" />
        </Media>
        <div className="mono wall-size">
          {640 * units} × 1920 mm &nbsp; / &nbsp;{" "}
          {units === 1 ? "1:3" : units === 3 ? "1:1" : "2:1"}
        </div>
        <div className="choices">
          {[1, 3, 6].map((count, i) => (
            <button key={count} aria-pressed={units === count} onClick={() => setUnits(count)}>
              <span className="wall-icon">
                {Array.from({ length: count }, (_, j) => (
                  <i key={j} />
                ))}
              </span>
              {
                [
                  t("1 Unit Solo", "1 Unit Tunggal"),
                  t("3 Units Square", "3 Unit Persegi"),
                  t("6 Units Panoramic", "6 Unit Panorama"),
                ][i]
              }
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Control() {
  const { t } = useSite();
  const solutions = [
    [t("Interactive Flat Panels", "Panel Datar Interaktif"), "flat-panel"],
    ["Panel LED", "panel-led"],
    ["Smart Podium", "contact"],
    [t("Cameras", "Kamera"), "webcam"],
  ];
  return (
    <section id="control" className="band">
      <div className="wrap">
        <div className="reveal">
          <div className="eyebrow">{t("Connectivity", "Konektivitas")}</div>
          <h2>
            {t("Plug, stream,", "Hubungkan, tayangkan,")}
            <br />
            {t("control anywhere.", "kendalikan dari mana saja.")}
          </h2>
        </div>
        <div className="bento reveal">
          <article>
            <MonitorPlay />
            <h3>{t("Synchronous & asynchronous playback", "Pemutaran sinkron & asinkron")}</h3>
            <p>
              {t(
                "Mirror a live source or run a saved playlist independently.",
                "Tampilkan sumber langsung atau putar daftar konten tersimpan secara mandiri.",
              )}
            </p>
            <Media name="playback" className="playback">
              <img src="/media/panorama.webp" loading="lazy" alt="HPF LED" />
              <i />
            </Media>
          </article>
          <article>
            <Smartphone />
            <h3>{t("Publish from your phone", "Publikasi dari ponsel")}</h3>
            <p>
              {t(
                "Update your displays wirelessly over WiFi with the mobile app.",
                "Perbarui layar secara nirkabel melalui WiFi dengan aplikasi seluler.",
              )}
            </p>
          </article>
          <article>
            <h3>{t("Your connections", "Pilihan koneksi")}</h3>
            <div className="ports">
              {(
                [
                  [Wifi, "WiFi"],
                  [Usb, "USB"],
                  [Network, "LAN"],
                  [Cable, "HDMI"],
                ] as const
              ).map(([Icon, label]) => (
                <span key={label}>
                  <Icon />
                  {label}
                </span>
              ))}
            </div>
          </article>
        </div>
        <div className="solutions">
          <strong>{t("Explore More HPF Solutions", "Jelajahi Solusi HPF Lainnya")}</strong>
          {solutions.map(([label, link]) => (
            <a
              href={`https://hpf.co.id/${link}`}
              key={link}
              target="_blank"
              rel="noreferrer"
              title={
                link === "contact"
                  ? t("Ask HPF about Smart Podium", "Tanyakan Smart Podium kepada HPF")
                  : label
              }
            >
              {label} <ArrowUpRight size={16} />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Gallery() {
  const [scene, setScene] = useState(0);
  const { t } = useSite();
  const labels = [
    t("Luxury Retail", "Ritel Mewah"),
    t("Corporate Lobby", "Lobi Kantor"),
    t("Exhibition Booth", "Stan Pameran"),
    t("Café & F&B", "Kafe & F&B"),
  ];
  return (
    <section id="gallery" className="band centered">
      <div className="wrap">
        <div className="reveal">
          <div className="eyebrow">{t("Environments", "Lingkungan")}</div>
          <h2>{t("See it in your space.", "Lihat di ruang Anda.")}</h2>
        </div>
        <div className="choices">
          {labels.map((label, i) => (
            <button key={label} aria-pressed={scene === i} onClick={() => setScene(i)}>
              {label}
            </button>
          ))}
        </div>
        <Media name={`scene-${scene}`} key={scene} className="gallery">
          <img src={`/media/scene-${scene}.webp`} alt={labels[scene]} loading="lazy" />
        </Media>
      </div>
    </section>
  );
}

export default function Story() {
  return (
    <>
      <Fold />
      <Armor />
      <Splicing />
      <Control />
      <Gallery />
    </>
  );
}
